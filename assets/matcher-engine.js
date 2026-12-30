/* Smart Apply · shortlist engine
 * Deterministic, explainable programme matching over window.PROGRAMS.
 * Exposes window.buildShortlist(profile).
 *
 * Scoring (points add up, result is clamped to 0-100):
 *   preferred city ........................ +18
 *   field match / adjacent field ........... +30 / +14
 *   GPA meets the programme bar ............ +22  (else -30)
 *   tuition within budget .................. +18  (<=1.35x budget +6, above -18)
 *   language pathway ....................... +10
 *   scholarship available .................. +8
 *   work / internship experience (business)  +6
 * Tiers: >=70 best fit, 50-69 good fit, otherwise explore.
 * A programme in an unrelated field (no keyword or adjacent-field overlap with
 * the applicant's interest / major) takes a documented -25 cross-field penalty
 * so unrelated subjects cannot reach the best-fit tier.
 * Caps: 5 best, 6 good, 5 explore.
 */
(function (root) {
  'use strict';

  var INTEREST_FIELD = {
    'Business & Management': 'Business',
    'Computer Science & AI': 'Computer Science',
    'Engineering': 'Engineering',
    'Chinese Language': 'Chinese Language',
    'Medicine & Public Health': 'Medicine',
    'International Relations': 'International Relations',
    'Design & Architecture': 'Design'
  };

  var FIELD_KEYWORDS = {
    'Business': ['business', 'management', 'mba', 'accounting', 'account', 'finance', 'financial', 'marketing', 'supply chain', 'logistics', 'economics', 'econ', 'commerce', 'trade', 'banking', 'entrepreneur'],
    'Computer Science': ['computer', 'software', 'artificial intelligence', 'machine learning', 'data science', 'informatics', 'information technology', 'programming', 'cyber', 'ai '],
    'Engineering': ['engineering', 'mechanical', 'civil', 'electronic', 'electrical', 'automation', 'manufacturing', 'structural', 'materials', 'aerospace', 'mechatronic'],
    'Chinese Language': ['chinese language', 'mandarin', 'hsk', 'linguistics', 'translation', 'language and literature', 'sinology', 'teaching chinese'],
    'Medicine': ['medicine', 'medical', 'clinical', 'public health', 'health', 'nursing', 'pharmacy', 'epidemiology', 'biomedical', 'mbbs'],
    'International Relations': ['international relations', 'relations', 'politics', 'political', 'diplomacy', 'diplomatic', 'public policy', 'global affairs', 'international studies', 'law'],
    'Design': ['design', 'architecture', 'architectural', 'urban planning', 'visual', 'interior', 'industrial design', 'portfolio']
  };

  var ADJACENT = {
    'Business': ['International Relations'],
    'International Relations': ['Business'],
    'Computer Science': ['Engineering'],
    'Engineering': ['Computer Science', 'Design', 'Medicine'],
    'Design': ['Engineering'],
    'Medicine': ['Engineering'],
    'Chinese Language': ['International Relations']
  };

  var LEVEL_ORDER = ['Bachelor', 'Master', 'PhD'];

  var CAPS = { best: 5, good: 6, explore: 5 };

  function str(v) { return v == null ? '' : String(v).trim(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function has(text, word) { return text.indexOf(word) >= 0; }

  function detectFields(text) {
    var t = str(text).toLowerCase();
    if (!t) return [];
    var out = [];
    Object.keys(FIELD_KEYWORDS).forEach(function (field) {
      var words = FIELD_KEYWORDS[field];
      for (var i = 0; i < words.length; i++) {
        if (has(t, words[i])) { out.push(field); return; }
      }
    });
    return out;
  }

  function normalise(profile) {
    var p = profile || {};
    var level = str(p.target);
    if (LEVEL_ORDER.indexOf(level) < 0) level = 'Master';
    var interest = str(p.interest);
    var fieldFromInterest = INTEREST_FIELD[interest] || '';
    var textFields = detectFields([str(p.major), str(p.background)].join(' '));
    var primaryField = fieldFromInterest || textFields[0] || '';
    var workYears = num(p.workYears);
    if (!workYears) {
      var m = str(p.background).match(/(\d+(?:\.\d+)?)\s*(?:\+)?\s*(?:years|year|yrs|yr)/i);
      if (m) workYears = Number(m[1]);
    }
    return {
      level: level,
      city: str(p.city),
      gpa: num(p.gpa),
      hasGpa: str(p.gpa) !== '' && isFinite(Number(p.gpa)),
      budget: num(p.budget),
      language: str(p.language) || 'English',
      interest: interest,
      interestField: fieldFromInterest,
      textFields: textFields,
      primaryField: primaryField,
      internships: num(p.internships),
      workYears: workYears,
      intake: str(p.intake) || '2027',
      major: str(p.major),
      citizenship: str(p.citizenship)
    };
  }

  function fieldScore(prog, prefs) {
    var reasons = [], caveats = [];
    var hit = false, adjacent = false;

    if (prefs.primaryField && prog.field === prefs.primaryField) hit = true;
    if (!hit && prefs.textFields.indexOf(prog.field) >= 0) hit = true;
    if (!hit) {
      prefs.textFields.concat(prefs.primaryField ? [prefs.primaryField] : []).forEach(function (f) {
        if (ADJACENT[f] && ADJACENT[f].indexOf(prog.field) >= 0) adjacent = true;
      });
    }
    if (!hit && !adjacent) {
      var nameLower = str(prog.programme).toLowerCase();
      Object.keys(FIELD_KEYWORDS).forEach(function (field) {
        if (field !== prog.field) return;
        FIELD_KEYWORDS[field].forEach(function (w) {
          if (w.length > 3 && has(nameLower, w) && prefs.major && has(prefs.major.toLowerCase(), w)) hit = true;
        });
      });
    }
    if (hit) {
      reasons.push('Matches your academic field');
      return { points: 30, reasons: reasons, caveats: caveats, matched: true };
    }
    if (adjacent) {
      reasons.push('Adjacent field — your background transfers');
      return { points: 14, reasons: reasons, caveats: caveats, matched: true };
    }
    if (!prefs.primaryField && !prefs.textFields.length) {
      caveats.push('Field not stated in your profile — check the curriculum before applying');
      return { points: 0, reasons: reasons, caveats: caveats, matched: false };
    }
    caveats.push('Different field of study — explain your motivation in the statement of purpose');
    return { points: -25, reasons: reasons, caveats: caveats, matched: false };
  }

  function languageScore(prog, prefs) {
    var eng = str(prog.english);
    var englishReady = /ielts|toefl|pte|english/i.test(eng);
    var chineseReady = prog.field === 'Chinese Language' || /hsk|chinese-taught/i.test(eng);
    if (prefs.language === 'Chinese') {
      if (chineseReady) return { points: 10, reason: 'Chinese-taught pathway matches your preference' };
      return { points: 0, reason: '' };
    }
    if (prefs.language === 'Either') {
      if (englishReady || chineseReady) return { points: 10, reason: 'Teaching language matches your flexible preference' };
      return { points: 0, reason: '' };
    }
    if (englishReady) return { points: 10, reason: 'English-taught — your language certificate applies' };
    return { points: 0, reason: '' };
  }

  function scoreProgramme(prog, prefs, index) {
    var score = 0;
    var reasons = [];
    var caveats = [];

    if (prefs.city && prog.city === prefs.city) {
      score += 18;
      reasons.push('In your preferred city, ' + prog.city);
    } else if (prefs.city) {
      caveats.push('Outside your preferred city — kept as an explore option');
    }

    var f = fieldScore(prog, prefs);
    score += f.points;
    reasons = reasons.concat(f.reasons);
    caveats = caveats.concat(f.caveats);

    if (prefs.hasGpa) {
      if (prefs.gpa >= prog.gpa) {
        score += 22;
        reasons.push('GPA meets the typical requirement');
      } else {
        score -= 30;
        caveats.push('Your GPA is below the usual bar for this programme');
      }
    }

    if (prefs.budget > 0) {
      if (prog.tuitionRMB <= prefs.budget) {
        score += 18;
        reasons.push('Within your budget');
      } else if (prog.tuitionRMB <= prefs.budget * 1.35) {
        score += 6;
        reasons.push('Slightly above your budget but realistic');
      } else {
        score -= 18;
        caveats.push('Tuition is above your stated budget');
      }
    }

    var l = languageScore(prog, prefs);
    score += l.points;
    if (l.reason) reasons.push(l.reason);

    if (prog.scholarship) {
      score += 8;
      reasons.push('CSC / university scholarships available');
    } else {
      caveats.push('No scholarship listed — plan for full tuition');
    }

    var businessLike = /business|management|mba|marketing|accounting|finance|supply chain|logistics/i.test(prog.programme + ' ' + prog.field);
    if (businessLike && (prefs.internships >= 2 || prefs.workYears >= 1)) {
      score += 6;
      reasons.push('Work or internship experience strengthens this application');
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    return {
      uni: prog.uni,
      city: prog.city,
      programme: prog.programme,
      level: prog.level,
      field: prog.field,
      duration: prog.duration,
      tuitionRMB: prog.tuitionRMB,
      gpa: prog.gpa,
      english: prog.english,
      notes: prog.notes,
      about: prog.about,
      deadline: prog.deadline,
      intake: prog.intake,
      url: prog.url,
      scholarship: !!prog.scholarship,
      score: score,
      reasons: reasons,
      caveats: caveats,
      _index: index,
      _raw: score,
      _gpaPenalty: prefs.hasGpa && prefs.gpa < prog.gpa
    };
  }

  function compare(a, b) {
    if (b.score !== a.score) return b.score - a.score;
    if (a.tuitionRMB !== b.tuitionRMB) return a.tuitionRMB - b.tuitionRMB;
    return a._index - b._index;
  }

  function tierKey(score) {
    if (score >= 70) return 'best';
    if (score >= 50) return 'good';
    return 'explore';
  }

  function assemble(items, prefs, opts) {
    var list = items.map(function (it) {
      var clone = {};
      Object.keys(it).forEach(function (k) { clone[k] = it[k]; });
      if (opts.gpaRelaxed && clone._gpaPenalty) {
        clone.score = Math.max(0, Math.min(100, clone.score + 30));
        clone.caveats = clone.caveats.filter(function (c) { return !/GPA is below/i.test(c); });
        clone.reasons = clone.reasons.concat(['GPA assessed holistically against your other strengths']);
      }
      var tier = tierKey(clone.score);
      if (opts.cityStrict && prefs.city && clone.city !== prefs.city) tier = 'explore';
      clone.tier = tier;
      return clone;
    });
    list.sort(compare);

    var tiers = [
      { key: 'best', label: 'Best fit', items: [] },
      { key: 'good', label: 'Good fit', items: [] },
      { key: 'explore', label: 'Explore', items: [] }
    ];
    list.forEach(function (it) {
      var bucket = tiers.filter(function (t) { return t.key === it.tier; })[0];
      if (bucket && bucket.items.length < CAPS[bucket.key]) bucket.items.push(it);
    });
    var total = tiers.reduce(function (n, t) { return n + t.items.length; }, 0);
    return { tiers: tiers, total: total, sorted: list };
  }

  function summaryFor(tiers, prefs) {
    var cities = [];
    tiers.forEach(function (t) {
      if (t.key === 'explore') return;
      t.items.forEach(function (it) {
        if (cities.indexOf(it.city) < 0) cities.push(it.city);
      });
    });
    if (!cities.length) {
      tiers.forEach(function (t) {
        t.items.forEach(function (it) { if (cities.indexOf(it.city) < 0) cities.push(it.city); });
      });
    }
    var focus = prefs.interestField || prefs.primaryField || prefs.major || 'your field';
    var gpaText = prefs.hasGpa ? prefs.gpa.toFixed(2) : '';
    var line;
    if (gpaText) {
      line = 'Preliminary shortlist for an applicant with a ' + gpaText + '/4.0 GPA in ' + focus +
        ", targeting a " + prefs.level + "'s for the Sep " + prefs.intake + ' intake.';
    } else {
      line = "Preliminary shortlist for a " + prefs.level + "'s applicant in " + focus +
        ' for the Sep ' + prefs.intake + ' intake.';
    }
    var intakeLabel = 'Sep ' + prefs.intake;
    return { cities: cities, intake: prefs.intake, line: line, intakeLabel: intakeLabel, focus: focus };
  }

  function buildShortlist(profile) {
    var prefs = normalise(profile);
    var programs = root.PROGRAMS || [];

    var eligible = programs
      .map(function (p, i) { return scoreProgramme(p, prefs, i); })
      .filter(function (s) { return s.level === prefs.level; });

    // No programme at the requested level exists in the dataset: fall back to
    // the nearest level, clearly flagged, so the applicant still gets a plan.
    if (!eligible.length) {
      var want = LEVEL_ORDER.indexOf(prefs.level);
      var nearest = LEVEL_ORDER.filter(function (l) { return l !== prefs.level; }).sort(function (a, b) {
        return Math.abs(LEVEL_ORDER.indexOf(a) - want) - Math.abs(LEVEL_ORDER.indexOf(b) - want);
      })[0];
      eligible = programs
        .map(function (p, i) { return scoreProgramme(p, prefs, i); })
        .filter(function (s) { return s.level === nearest; })
        .map(function (s) {
          s.caveats = s.caveats.concat(['No ' + prefs.level + ' programme in this dataset — shown as a ' + s.level + ' pathway']);
          return s;
        });
    }

    var attempts = [
      { cityStrict: true, gpaRelaxed: false },
      { cityStrict: false, gpaRelaxed: false },
      { cityStrict: false, gpaRelaxed: true }
    ];
    var result = null;
    for (var i = 0; i < attempts.length; i++) {
      result = assemble(eligible, prefs, attempts[i]);
      if (result.total >= 3) break;
    }
    if (!result) result = assemble(eligible, prefs, attempts[0]);

    // Guarantee at least three programmes: relax the field / tuition filters by
    // taking the highest scoring eligible programmes that were capped out.
    if (result.total < 3) {
      var extra = result.sorted.filter(function (it) {
        return !result.tiers.some(function (t) { return t.items.indexOf(it) >= 0; });
      });
      var explore = result.tiers.filter(function (t) { return t.key === 'explore'; })[0];
      extra.slice(0, 3 - result.total).forEach(function (it) {
        if (explore.items.length < CAPS.explore) explore.items.push(it);
      });
      result.total = result.tiers.reduce(function (n, t) { return n + t.items.length; }, 0);
    }

    var all = [];
    result.tiers.forEach(function (t) { t.items.forEach(function (it) { all.push(it); }); });
    var tuitions = all.map(function (it) { return it.tuitionRMB; });
    var summary = summaryFor(result.tiers, prefs);

    return {
      generatedAt: new Date().toISOString(),
      summary: { cities: summary.cities, intake: summary.intakeLabel, line: summary.line },
      tiers: result.tiers.map(function (t) {
        return {
          key: t.key,
          label: t.label,
          items: t.items.map(function (it) {
            var out = {};
            Object.keys(it).forEach(function (k) { if (k.charAt(0) !== '_') out[k] = it[k]; });
            delete out.tier;
            return out;
          })
        };
      }),
      stats: {
        count: all.length,
        tuitionMin: tuitions.length ? Math.min.apply(null, tuitions) : 0,
        tuitionMax: tuitions.length ? Math.max.apply(null, tuitions) : 0
      }
    };
  }

  root.buildShortlist = buildShortlist;
  if (typeof module !== 'undefined' && module.exports) module.exports = { buildShortlist: buildShortlist };
})(typeof window !== 'undefined' ? window : globalThis);
