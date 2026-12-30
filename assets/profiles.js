
(function(){
  var uniInfo={
    'Tsinghua University':{site:'https://www.tsinghua.edu.cn/en/',founded:'1911',
      en:'Founded in 1911, Tsinghua University is one of China\u2019s leading research universities, strong in engineering, computer science and management, with a broad catalogue of English-taught master\u2019s and doctoral programmes.',
      zh:'清华大学创建于1911年，工科、计算机与管理学科领先，英语授课硕博项目丰富。'},
    'Peking University':{site:'https://english.pku.edu.cn/',founded:'1898',
      en:'Founded in 1898, Peking University is China\u2019s oldest modern national university, strongest in humanities, natural sciences, economics and medicine, with a wide range of English-taught graduate programmes.',
      zh:'北京大学创建于1898年，人文、理学、经济与医学优势突出，英语授课研究生项目丰富。'},
    'Beihang University':{site:'https://ev.buaa.edu.cn/',founded:'1952',
      en:'Founded in 1952, Beihang University in Beijing specialises in aerospace, aeronautics, automation and computer science, and offers English-taught master\u2019s and doctoral programmes with strong industry ties.',
      zh:'北京航空航天大学创建于1952年，航空宇航、自动化与计算机见长，开设英语授课硕博项目。'},
    'Beijing Normal University':{site:'https://english.bnu.edu.cn/',founded:'1902',
      en:'Founded in 1902, Beijing Normal University is China\u2019s leading teacher-training university, recognised for education, psychology, Chinese language and humanities, with English-taught graduate options.',
      zh:'北京师范大学创建于1902年，教育、心理、中文与人文见长，开设英语授课研究生项目。'},
    'Renmin University of China':{site:'https://en.ruc.edu.cn/',founded:'1937',
      en:'Founded in 1937, Renmin University of China focuses on law, economics, finance, journalism and public administration, and offers English-taught master\u2019s programmes in Beijing.',
      zh:'中国人民大学创建于1937年，法学、经济、金融与新闻传播见长，开设英语授课硕士项目。'},
    'Beijing Institute of Technology':{site:'https://english.bit.edu.cn/',founded:'1940',
      en:'Founded in 1940, Beijing Institute of Technology is a leading engineering university known for mechanical engineering, automation, vehicle engineering and management, with English-taught programmes.',
      zh:'北京理工大学创建于1940年，机械、自动化、车辆工程与管理见长，开设英语授课项目。'},
    'Fudan University':{site:'https://www.fudan.edu.cn/en/',founded:'1905',
      en:'Founded in 1905, Fudan University is a comprehensive research university in Shanghai, recognised for business, medicine, economics and social sciences, with extensive international partnerships.',
      zh:'复旦大学创建于1905年，位于上海，商科、医学、经济与社会科学见长，国际合作广泛。'},
    'Shanghai Jiao Tong University':{site:'https://en.sjtu.edu.cn/',founded:'1896',
      en:'Founded in 1896, Shanghai Jiao Tong University is a leading engineering and medical university offering English-taught programmes in engineering, business and medicine with close industry collaboration.',
      zh:'上海交通大学创建于1896年，工科与医学实力突出，开设工程、商科与医学英语授课项目。'},
    'Tongji University':{site:'https://en.tongji.edu.cn/',founded:'1907',
      en:'Founded in 1907, Tongji University in Shanghai is best known for architecture, civil engineering, urban planning and design, and runs a large number of English-taught graduate programmes.',
      zh:'同济大学创建于1907年，建筑、土木、城市规划与设计见长，英语授课研究生项目众多。'},
    'East China Normal University':{site:'https://english.ecnu.edu.cn/',founded:'1951',
      en:'Founded in 1951, East China Normal University in Shanghai is strong in education, psychology, Chinese language and natural sciences, with English-taught master\u2019s and doctoral tracks.',
      zh:'华东师范大学创建于1951年，教育、心理、中文与理学见长，开设英语授课硕博项目。'},
    'Shanghai University of Finance and Economics':{site:'https://english.sufe.edu.cn/',founded:'1917',
      en:'Founded in 1917, Shanghai University of Finance and Economics is a finance-focused university known for accounting, economics, finance and business, with English-taught master\u2019s programmes.',
      zh:'上海财经大学创建于1917年，会计、经济、金融与商科见长，开设英语授课硕士项目。'},
    'Sun Yat-sen University':{site:'https://www.sysu.edu.cn/sysuen/',founded:'1924',
      en:'Founded in 1924 by Dr Sun Yat-sen, Sun Yat-sen University operates across Guangzhou, Zhuhai and Shenzhen, known for medicine, business and humanities, with English-taught medical tracks.',
      zh:'中山大学由孙中山先生于1924年创办，布局广州、珠海、深圳，医学、商科与人文见长。'},
    'Jinan University':{site:'https://english.jnu.edu.cn/',founded:'1906',
      en:'Founded in 1906, Jinan University in Guangzhou is known as the university for overseas Chinese, with strengths in business, journalism, Chinese language and long experience with international students.',
      zh:'暨南大学创建于1906年，被誉为“华侨最高学府”，商科、新闻与中文见长。'},
    'South China University of Technology':{site:'https://www.scut.edu.cn/en/',founded:'1952',
      en:'Founded in 1952, South China University of Technology in Guangzhou is a leading engineering university strong in materials, architecture, chemical engineering and food science, with English-taught programmes.',
      zh:'华南理工大学创建于1952年，材料、建筑、化工与食品科学见长，开设英语授课项目。'},
    'South China Normal University':{site:'https://english.scnu.edu.cn/',founded:'1933',
      en:'Founded in 1933, South China Normal University in Guangzhou focuses on education, psychology, science and Chinese language teaching, with English-taught graduate programmes.',
      zh:'华南师范大学创建于1933年，教育、心理、理学与汉语教学见长，开设英语授课研究生项目。'},
    'Guangzhou University':{site:'https://english.gzhu.edu.cn/',founded:'1927',
      en:'Guangzhou University is a comprehensive municipal university strong in civil engineering, business, education and arts, with growing English-taught programmes and lower living costs.',
      zh:'广州大学是市属综合性大学，土木、商科、教育与艺术见长，英语授课项目逐年增加。'},
    'Shenzhen University':{site:'https://en.szu.edu.cn/',founded:'1983',
      en:'Founded in 1983 in Shenzhen, Shenzhen University is a fast-growing comprehensive university focused on technology, design, business and medicine, closely tied to the Greater Bay Area innovation ecosystem.',
      zh:'深圳大学创建于1983年，聚焦技术、设计与商科，紧邻大湾区创新生态。'},
    'Southern University of Science and Technology':{site:'https://www.sustech.edu.cn/en/',founded:'2011',
      en:'Founded in 2011, Southern University of Science and Technology in Shenzhen is a research-intensive university focused on science, engineering and computer science, with English as a main teaching language.',
      zh:'南方科技大学创建于2011年，以理学、工程与计算机为主，英语为主要教学语言之一。'},
    'The Chinese University of Hong Kong, Shenzhen':{site:'https://www.cuhk.edu.cn/en',founded:'2014',
      en:'Established in 2014, The Chinese University of Hong Kong, Shenzhen offers English-taught degrees in business, data science, engineering and humanities with a bilingual campus in Longgang.',
      zh:'香港中文大学（深圳）成立于2014年，商科、数据科学、工程与人文采用英语授课。'},
    'Zhejiang University':{site:'https://www.zju.edu.cn/english/',founded:'1897',
      en:'Founded in 1897, Zhejiang University is a comprehensive university in Hangzhou spanning engineering, agriculture, science and medicine, with a large English-taught graduate portfolio.',
      zh:'浙江大学创建于1897年，位于杭州，覆盖工、农、理、医等学科，英语授课研究生项目多。'},
    'Hangzhou Dianzi University':{site:'https://en.hdu.edu.cn/',founded:'1956',
      en:'Founded in 1956, Hangzhou Dianzi University specialises in electronics, communications, computer science and management, with English-taught programmes and strong links to Zhejiang\u2019s tech sector.',
      zh:'杭州电子科技大学创建于1956年，电子、通信、计算机与管理见长，与浙江科技产业联系紧密。'},
    'Wuhan University':{site:'https://en.whu.edu.cn/',founded:'1893',
      en:'Founded in 1893, Wuhan University is famous for its cherry-blossom campus, with strengths in law, geomatics, engineering and science, and a growing set of English-taught graduate options.',
      zh:'武汉大学创建于1893年，以樱花校园闻名，法学、测绘、工程与理学实力强。'},
    'Huazhong University of Science and Technology':{site:'https://english.hust.edu.cn/',founded:'1952',
      en:'Founded in 1952, Huazhong University of Science and Technology in Wuhan is known for engineering, medicine, optoelectronics and management, with a wide range of English-taught degrees.',
      zh:'华中科技大学创建于1952年，工程、医学、光电与管理见长，英语授课学位项目丰富。'},
    'Xiamen University':{site:'https://en.xmu.edu.cn/',founded:'1921',
      en:'Founded in 1921 by Tan Kah Kee, Xiamen University is a coastal comprehensive university known for economics, management, chemistry and marine science, with English-taught programmes and scholarship support.',
      zh:'厦门大学由陈嘉庚先生于1921年创办，经济、管理、化学与海洋科学见长。'},
    'Huaqiao University':{site:'https://en.hqu.edu.cn/',founded:'1960',
      en:'Founded in 1960, Huaqiao University in Xiamen and Quanzhou serves overseas Chinese students, strong in business, engineering and Chinese language, with English-taught programmes and scholarship options.',
      zh:'华侨大学创建于1960年，面向华侨学生，商科、工程与中文见长，开设英语授课项目。'},
    'Nanjing University':{site:'https://www.nju.edu.cn/en/',founded:'1902',
      en:'Founded in 1902, Nanjing University is a top comprehensive university strong in natural sciences, humanities, computer science and environmental studies, with English-taught graduate programmes.',
      zh:'南京大学创建于1902年，理学、人文、计算机与环境学科见长，开设英语授课研究生项目。'},
    'Southeast University':{site:'https://www.seu.edu.cn/english/main.htm',founded:'1902',
      en:'Founded in 1902, Southeast University in Nanjing is known for architecture, civil engineering, electronics and medicine, offering English-taught master\u2019s and doctoral programmes.',
      zh:'东南大学创建于1902年，建筑、土木、电子与医学见长，开设英语授课硕博项目。'},
    'Nankai University':{site:'https://en.nankai.edu.cn/',founded:'1919',
      en:'Founded in 1919, Nankai University in Tianjin is strong in economics, chemistry, mathematics and management, with English-taught graduate programmes and a historic campus.',
      zh:'南开大学创建于1919年，经济、化学、数学与管理见长，开设英语授课研究生项目。'},
    'Xi\'an Jiaotong University':{site:'https://en.xjtu.edu.cn/',founded:'1896',
      en:'Founded in 1896, Xi\u2019an Jiaotong University is a leading engineering university known for energy, electrical engineering, mechanical engineering and management, with English-taught programmes.',
      zh:'西安交通大学创建于1896年，能源、电气、机械与管理见长，开设英语授课项目。'},
    'Sichuan University':{site:'https://en.scu.edu.cn/',founded:'1896',
      en:'Founded in 1896, Sichuan University in Chengdu is a large comprehensive university known for medicine, engineering, materials and humanities, with English-taught clinical and engineering tracks.',
      zh:'四川大学创建于1896年，医学、工程、材料与人文见长，开设英语授课临床与工程方向。'}
  };
  var modal=document.getElementById('uniModal');
  var box=document.getElementById('uniModalBody');
  var schools=document.getElementById('schools');
  if (!modal || !schools) return;
  var current='', trigger;
  function t(en,zh){return lang==='en'?en:zh}
  function findU(name){for(var i=0;i<universities.length;i++){if(universities[i].name===name)return universities[i]}return null}
  function render(){
    var u=findU(current); if(!u) return;
    var x=uniInfo[current]||{};
    box.innerHTML='<div class="uni-modal-media" style="margin:0 0 18px;border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:#efe4cf"><img src="'+u.img+'" alt="'+u.city+'" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></div>'+'<span class="tag">'+t('UNIVERSITY PROFILE','院校档案')+'</span>'
      +'<h3>'+t(u.name,u.zh)+'<small>'+t(u.zh,u.name)+'</small></h3>'
      +'<p class="uni-modal-about">'+t(x.en||'',x.zh||'')+'</p>'
      +'<div class="uni-facts">'
      +'<div><span>'+t('Founded','建校时间')+'</span><b>'+(x.founded||'—')+'</b></div>'
      +'<div><span>'+t('City','所在城市')+'</span><b>'+u.city+'</b></div>'
      +'<div><span>'+t('Degree levels','学位层次')+'</span><b>'+u.degrees.join(' / ')+'</b></div>'
      +'<div><span>'+t('Scholarships','奖学金')+'</span><b>'+u.fund.join(' · ')+'</b></div></div>'
      +'<p class="uni-modal-note">'+t('Programme details, tuition and scholarship policies follow each university\u2019s official announcements.','专业设置、学费与奖学金政策以各校官方公布为准。')+'</p>'
      +'<div class="uni-modal-actions"><a class="btn" href="'+(x.site||'#')+'" target="_blank" rel="noopener">'+t('Visit official website ↗','前往学校官网 ↗')+'</a>'
      +'<button class="btn outline" type="button" id="uniFitBtn">'+t('Check my fit →','评估匹配 →')+'</button></div>';
    var fit=document.getElementById('uniFitBtn');
    if(fit) fit.onclick=function(){location.href='matcher.html#matcher'};
  }
  function open(name){trigger=document.activeElement;current=name;render();modal.showModal();document.body.style.overflow='hidden';var c=document.getElementById('uniModalClose');if(c)c.focus()}
  function close(){modal.close();document.body.style.overflow='';trigger?.focus()}
  schools.addEventListener('click',function(e){var card=e.target.closest('article.school');if(!card)return;open(card.getAttribute('data-name'))});
  schools.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var card=e.target.closest('article.school');if(!card)return;e.preventDefault();open(card.getAttribute('data-name'))});
  modal.addEventListener('click',function(e){if(e.target===modal||e.target.getAttribute('data-close')||e.target.id==='uniModalClose')close()});
  modal.addEventListener('cancel', event => { event.preventDefault(); close(); });
  document.getElementById('language').addEventListener('click',function(){if(modal.open)render()});
})();
