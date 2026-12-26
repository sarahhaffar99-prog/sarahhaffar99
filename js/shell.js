$('#back').innerHTML=icon('back'); $('#morebtn').innerHTML=icon('more');
$('#bell').innerHTML=icon('bell')+'<span id="badge" hidden></span>';
$('nav').innerHTML=[['home','Home'],['discover','Discover'],['tasks','Tasks'],['habits','Habits'],['goals','Goals']].map(([k,l])=>`<button data-a="go" data-v="#${k}">${icon(k)}<span>${l}</span></button>`).join('');
