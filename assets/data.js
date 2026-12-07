/* Shared content: every technology from the CV and the LinkedIn About,
   grouped by the architecture layer it lives in (newest to oldest inside each group), plus how they connect.
   Used by the home hero (hero.js). engineering.html mirrors the same groups. */
(function () {
  var GROUPS = [
    { id:'lead', name_pt:'LIDERANÇA · IA', title_pt:'Liderança e IA', sub_pt:'Práticas • Padrões • Agentes', title:'Leadership & AI', name:'LEADERSHIP · AI', sub:'Practices • Patterns • Agents', color:'#FBBF24', items:[
        ['agents','AI AGENTS','AGENTES DE IA'],['devin','DEVIN'],['copilot','COPILOT'],['prompts','PROMPT PLAYBOOKS','PLAYBOOKS DE PROMPT'],['tests','AUTOMATED TESTS','TESTES AUTOMATIZADOS'],['review','CODE REVIEW'],
        ['mentoring','MENTORING','MENTORIA'],['cqrs','CQRS'],['cleanarch','CLEAN ARCHITECTURE'],['ddd','DDD'],['lead','TECH LEADERSHIP','LIDERANÇA TÉCNICA'],['arch','SOFTWARE ARCHITECTURE','ARQUITETURA DE SOFTWARE'],
        ['sysd','SYSTEMS DESIGN','DESIGN DE SISTEMAS'],['solid','SOLID'],['scrum','SCRUM'],['agile','AGILE'],['tfs','TFS']]},
    { id:'fe', name_pt:'EXPERIÊNCIA', title_pt:'Experiência', sub_pt:'Web • Interfaces em tempo real', title:'Experience', name:'EXPERIENCE', sub:'Web • Real-time UI', color:'#F472B6', items:[
        ['typescript','TYPESCRIPT'],['angular','ANGULAR'],['signalr','SIGNALR'],['websockets','WEBSOCKETS'],['knockout','KNOCKOUTJS'],['razor','RAZOR'],
        ['jquery','JQUERY'],['ajaxtk','AJAX TOOLKIT']]},
    { id:'be', name_pt:'APLICAÇÃO', title_pt:'Aplicação', sub_pt:'Serviços • APIs • BFF', title:'Application', name:'APPLICATION', sub:'Services • APIs • BFF', color:'#5CC8FF', items:[
        ['python','PYTHON'],['bff','BFF'],['rest','REST APIs'],['dotnet','.NET'],['csharp','C#'],['aspcore','ASP.NET CORE'],
        ['webapi','WEB API'],['aspmvc','ASP.NET MVC'],['wcf','WCF'],['smartcard','SMART CARD'],['activex','ACTIVEX'],['itext','ITEXTSHARP'],
        ['wkhtml','WKHTMLTOPDF'],['eo','ESSENTIAL OBJECTS'],['java','JAVA'],['hibernate','HIBERNATE'],['struts','STRUTS'],['vb6','VB6'],['delphi','DELPHI 7']]},
    { id:'int', name_pt:'INTEGRAÇÃO · EVENTOS', title_pt:'Integração e eventos', sub_pt:'Assíncrono • Mensageria • Workflow', title:'Integration & events', name:'INTEGRATION · EVENTS', sub:'Async • Messaging • Workflow', color:'#A78BFA', items:[
        ['eventbridge','EVENTBRIDGE'],['kafka','KAFKA'],['sqs','SQS'],['lambda','LAMBDA'],['eda','EVENT-DRIVEN','ORIENTADO A EVENTOS'],['reactive','REACTIVE SYSTEMS','SISTEMAS REATIVOS'],
        ['messaging','MESSAGING','MENSAGERIA'],['tibcoip','TIBCO iPROCESS'],['tibcobw','TIBCO BW']]},
    { id:'cloud', name_pt:'NUVEM · ENTREGA', title_pt:'Nuvem e entrega', sub_pt:'AWS • CI/CD • Infra como código', title:'Cloud & delivery', name:'CLOUD · DELIVERY', sub:'AWS • CI/CD • Infra as code', color:'#FB923C', items:[
        ['ghactions','GITHUB ACTIONS'],['terraform','TERRAFORM'],['edge','LAMBDA@EDGE'],['ecs','ECS'],['docker','DOCKER'],['cloudfront','CLOUDFRONT'],
        ['apigw','API GATEWAY'],['waf','WAF'],['nlb','NLB'],['sg','SECURITY GROUPS'],['s3','S3'],['aws','AWS'],
        ['cfn','CLOUDFORMATION'],['gitlab','GITLAB CI'],['cicd','CI/CD'],['winserver','WINDOWS SERVER']]},
    { id:'data', name_pt:'DADOS', title_pt:'Dados', sub_pt:'Relacional • Cache • Analytics', title:'Data', name:'DATA', sub:'Relational • Cache • Analytics', color:'#34D399', items:[
        ['athena','ATHENA'],['redis','ELASTICACHE REDIS'],['rds','RDS MYSQL'],['mysql','MYSQL'],['sqlserver','SQL SERVER'],['oracle','ORACLE'],
        ['postgres','POSTGRESQL']]},
    { id:'obs', name_pt:'OBSERVABILIDADE', title_pt:'Observabilidade', sub_pt:'APM • Logs • Tracing • SLO', title:'Observability', name:'OBSERVABILITY', sub:'APM • Logs • Tracing • SLO', color:'#F87171', side:true, items:[
        ['datadog','DATADOG'],['slo','SLOs'],['tracing','DISTRIBUTED TRACING','TRACING DISTRIBUÍDO'],['apm','APM'],['rum','RUM'],['dash','DASHBOARDS'],
        ['logs','LOGS'],['fullstory','FULLSTORY'],['appdynamics','APPDYNAMICS']]}
  ];

  // Relationships taken from how each tool was used in the CV
  var LINKS = [
    // leadership & AI
    ['lead','arch'],['arch','sysd'],['agile','scrum'],['scrum','tfs'],['lead','scrum'],['devin','agents'],['copilot','agents'],
    ['agents','prompts'],['prompts','tests'],['devin','tests'],['lead','agents'],['arch','eda'],['sysd','reactive'],
    ['tests','dotnet'],['tfs','csharp'],['arch','bff'],['slo','lead'],
    ['lead','mentoring'],['lead','review'],['review','tests'],['review','solid'],['arch','ddd'],['ddd','cqrs'],['cqrs','eda'],
    ['arch','cleanarch'],['cleanarch','solid'],['cleanarch','dotnet'],['solid','csharp'],['ddd','bff'],
    ['typescript','angular'],['appdynamics','rum'],['appdynamics','apm'],
    ['docker','ecs'],['cicd','gitlab'],['cicd','ghactions'],['ghactions','terraform'],['gitlab','cfn'],['terraform','aws'],['cfn','aws'],
    ['cicd','tests'],['cicd','docker'],['ghactions','docker'],['scrum','cicd'],
    // experience
    ['angular','bff'],['angular','rest'],['angular','knockout'],['razor','aspmvc'],['knockout','razor'],['jquery','ajaxtk'],
    ['ajaxtk','wcf'],['signalr','websockets'],['signalr','aspmvc'],['websockets','angular'],['jquery','razor'],
    ['angular','cloudfront'],['angular','rum'],['angular','fullstory'],
    // application
    ['csharp','dotnet'],['dotnet','aspcore'],['dotnet','aspmvc'],['aspmvc','webapi'],['webapi','rest'],['rest','bff'],
    ['bff','aspcore'],['wcf','dotnet'],['java','struts'],['struts','hibernate'],['hibernate','postgres'],['vb6','oracle'],
    ['csharp','activex'],['activex','smartcard'],['itext','csharp'],['wkhtml','csharp'],['eo','csharp'],['python','lambda'],
    ['csharp','vb6'],['delphi','vb6'],['aspcore','ecs'],['rest','apigw'],['bff','ecs'],['aspcore','redis'],['dotnet','sqlserver'],
    ['csharp','tibcoip'],['aspcore','datadog'],
    // integration
    ['eda','kafka'],['eda','eventbridge'],['eventbridge','sqs'],['sqs','lambda'],['kafka','ecs'],['lambda','eventbridge'],
    ['reactive','eda'],['tibcoip','tibcobw'],['tibcobw','messaging'],['messaging','sqs'],['messaging','kafka'],
    ['lambda','aws'],['lambda','athena'],['kafka','tracing'],
    // cloud
    ['aws','ecs'],['aws','s3'],['apigw','lambda'],['cloudfront','edge'],['cloudfront','waf'],['waf','apigw'],['nlb','ecs'],
    ['sg','nlb'],['sg','ecs'],['s3','athena'],['s3','cloudfront'],['winserver','sqlserver'],['ecs','rds'],['aws','cloudfront'],
    // data
    ['rds','mysql'],['webapi','mysql'],['redis','ecs'],['athena','logs'],['rds','datadog'],
    // observability
    ['datadog','apm'],['datadog','rum'],['datadog','logs'],['datadog','tracing'],['datadog','dash'],['dash','slo'],
    ['rum','fullstory'],['apm','ecs'],['tracing','lambda'],['apm','tracing'],['logs','tracing'],['appdynamics','ecs'],['appdynamics','angular']
  ];


  window.PORTFOLIO = { GROUPS: GROUPS, LINKS: LINKS };
})();
