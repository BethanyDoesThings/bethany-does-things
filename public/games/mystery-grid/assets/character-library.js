(function(root){
'use strict';
const roles=[
{id:'librarian',title:'Librarian',hair:'#493126',skin:'#d99b72',shirt:'#6c7fb6',pants:'#343b62',accessory:'book',hairStyle:'bun'},
{id:'gardener',title:'Gardener',hair:'#34271f',skin:'#b97954',shirt:'#67945b',pants:'#6a573f',accessory:'plant',hairStyle:'hat'},
{id:'clockmaker',title:'Clockmaker',hair:'#b6b0a2',skin:'#e5b58e',shirt:'#8a6655',pants:'#45404b',accessory:'gear',hairStyle:'swept'},
{id:'artist',title:'Artist',hair:'#3d2b50',skin:'#e4b18b',shirt:'#d36d92',pants:'#475d7a',accessory:'brush',hairStyle:'curly'},
{id:'curator',title:'Curator',hair:'#2e2534',skin:'#c88768',shirt:'#9471a8',pants:'#353044',accessory:'key',hairStyle:'bob'},
{id:'inventor',title:'Inventor',hair:'#6d4931',skin:'#e5b88e',shirt:'#d18b43',pants:'#40586a',accessory:'goggles',hairStyle:'spiky'}
];

// Setting-specific occupations. Artwork uses the same procedural SVG character system.
roles.push(
{id:'receptionist',title:'Receptionist',hair:'#4b302b',skin:'#d69a78',shirt:'#5b86a8',pants:'#343b62',accessory:'key',hairStyle:'bob',environments:['workplace','museum']},
{id:'manager',title:'Manager',hair:'#352b2c',skin:'#b97954',shirt:'#78659b',pants:'#343b62',accessory:'book',hairStyle:'swept',environments:['workplace','warehouse']},
{id:'chef',title:'Chef',hair:'#493126',skin:'#e5b58e',shirt:'#e8e2d9',pants:'#45404b',accessory:'gear',hairStyle:'hat',environments:['workplace','home','warehouse','estate','castle']},
{id:'cleaner',title:'Cleaner',hair:'#34271f',skin:'#c88768',shirt:'#579b91',pants:'#354b58',accessory:'plant',hairStyle:'bun',environments:['workplace','home','warehouse','airport','museum']},
{id:'security-officer',title:'Security Officer',hair:'#2e2534',skin:'#b97954',shirt:'#344e78',pants:'#29334b',accessory:'goggles',hairStyle:'swept',environments:['workplace','warehouse','bunker','airport','museum']},
{id:'maintenance-technician',title:'Maintenance Technician',hair:'#6d4931',skin:'#d99b72',shirt:'#c17a39',pants:'#40586a',accessory:'gear',hairStyle:'spiky',environments:['workplace','warehouse','bunker','airport']},
{id:'pilot',title:'Pilot',hair:'#493126',skin:'#e5b58e',shirt:'#405c91',pants:'#29334b',accessory:'goggles',hairStyle:'swept',environments:['airport']},
{id:'flight-attendant',title:'Flight Attendant',hair:'#34271f',skin:'#d99b72',shirt:'#a64f83',pants:'#343b62',accessory:'book',hairStyle:'bun',environments:['airport']},
{id:'baggage-handler',title:'Baggage Handler',hair:'#6d4931',skin:'#b97954',shirt:'#c17a39',pants:'#45404b',accessory:'key',hairStyle:'hat',environments:['airport','warehouse']},
{id:'air-traffic-controller',title:'Air Traffic Controller',hair:'#2e2534',skin:'#e4b18b',shirt:'#596d9c',pants:'#343b62',accessory:'gear',hairStyle:'bob',environments:['airport']},
{id:'customs-officer',title:'Customs Officer',hair:'#493126',skin:'#c88768',shirt:'#55745d',pants:'#343b62',accessory:'book',hairStyle:'swept',environments:['airport']},
{id:'aircraft-mechanic',title:'Aircraft Mechanic',hair:'#b6b0a2',skin:'#d99b72',shirt:'#8a6655',pants:'#45404b',accessory:'gear',hairStyle:'hat',environments:['airport','warehouse']},
{id:'royal-guard',title:'Royal Guard',hair:'#34271f',skin:'#b97954',shirt:'#9b354e',pants:'#343b62',accessory:'key',hairStyle:'swept',environments:['castle','estate']},
{id:'knight',title:'Knight',hair:'#493126',skin:'#e5b58e',shirt:'#8795a8',pants:'#45404b',accessory:'gear',hairStyle:'swept',environments:['castle','estate']},
{id:'royal-advisor',title:'Royal Advisor',hair:'#b6b0a2',skin:'#e4b18b',shirt:'#735b91',pants:'#343b62',accessory:'book',hairStyle:'bob',environments:['castle','estate']},
{id:'blacksmith',title:'Blacksmith',hair:'#34271f',skin:'#b97954',shirt:'#765347',pants:'#45404b',accessory:'gear',hairStyle:'hat',environments:['castle','estate','warehouse']},
{id:'stable-keeper',title:'Stable Keeper',hair:'#6d4931',skin:'#d99b72',shirt:'#67945b',pants:'#6a573f',accessory:'plant',hairStyle:'hat',environments:['castle','estate']},
{id:'castle-cook',title:'Castle Cook',hair:'#493126',skin:'#e5b58e',shirt:'#e8e2d9',pants:'#45404b',accessory:'book',hairStyle:'bun',environments:['castle','estate']},
{id:'warehouse-supervisor',title:'Warehouse Supervisor',hair:'#2e2534',skin:'#c88768',shirt:'#5b86a8',pants:'#343b62',accessory:'book',hairStyle:'swept',environments:['warehouse']},
{id:'forklift-operator',title:'Forklift Operator',hair:'#6d4931',skin:'#b97954',shirt:'#c17a39',pants:'#45404b',accessory:'goggles',hairStyle:'hat',environments:['warehouse']},
{id:'delivery-driver',title:'Delivery Driver',hair:'#493126',skin:'#d99b72',shirt:'#67945b',pants:'#40586a',accessory:'key',hairStyle:'swept',environments:['warehouse','airport','workplace']},
{id:'inventory-clerk',title:'Inventory Clerk',hair:'#34271f',skin:'#e4b18b',shirt:'#9471a8',pants:'#343b62',accessory:'book',hairStyle:'bob',environments:['warehouse','workplace']},
{id:'quality-inspector',title:'Quality Inspector',hair:'#b6b0a2',skin:'#e5b58e',shirt:'#6c7fb6',pants:'#45404b',accessory:'goggles',hairStyle:'swept',environments:['warehouse','workplace']},
{id:'scientist',title:'Scientist',hair:'#493126',skin:'#d99b72',shirt:'#e8e2d9',pants:'#40586a',accessory:'gear',hairStyle:'bun',environments:['bunker','workplace','museum']},
{id:'engineer',title:'Engineer',hair:'#6d4931',skin:'#b97954',shirt:'#c17a39',pants:'#45404b',accessory:'gear',hairStyle:'spiky',environments:['bunker','warehouse','airport']},
{id:'communications-officer',title:'Communications Officer',hair:'#2e2534',skin:'#c88768',shirt:'#596d9c',pants:'#343b62',accessory:'goggles',hairStyle:'bob',environments:['bunker','airport']},
{id:'medic',title:'Medic',hair:'#34271f',skin:'#e5b58e',shirt:'#e8e2d9',pants:'#579b91',accessory:'key',hairStyle:'bun',environments:['bunker','workplace','airport']},
{id:'researcher',title:'Researcher',hair:'#b6b0a2',skin:'#d99b72',shirt:'#9471a8',pants:'#343b62',accessory:'book',hairStyle:'swept',environments:['bunker','workplace','museum']},
{id:'security-specialist',title:'Security Specialist',hair:'#2e2534',skin:'#b97954',shirt:'#344e78',pants:'#29334b',accessory:'goggles',hairStyle:'spiky',environments:['bunker','workplace','airport']},
{id:'archivist',title:'Archivist',hair:'#493126',skin:'#e4b18b',shirt:'#78659b',pants:'#343b62',accessory:'book',hairStyle:'bun',environments:['museum','estate','castle','workplace']}
);

const accessories={
book:'<rect x="67" y="48" width="17" height="21" rx="2" fill="#e8c56c" stroke="#392c3d" stroke-width="2"/><path d="M75 49v19" stroke="#8e5a39" stroke-width="1.5"/>',
plant:'<path d="M74 61q-12-15-17-5 7 10 17 7m0-2q6-17 15-11-3 12-15 13" fill="#72a65e" stroke="#355b40" stroke-width="2"/><path d="M74 62v8" stroke="#76513b" stroke-width="2"/>',
gear:'<circle cx="75" cy="58" r="9" fill="#e1b75d" stroke="#4c3b35" stroke-width="2"/><circle cx="75" cy="58" r="3" fill="#4c3b35"/><path d="M75 46v4m0 16v4m-12-12h4m16 0h4m-20-8 3 3m10 10 3 3m0-16-3 3m-10 10-3 3" stroke="#4c3b35" stroke-width="2"/>',
brush:'<path d="M66 68 83 48l5 4-17 20z" fill="#b87b48" stroke="#473345" stroke-width="2"/><path d="m83 48 5-7q5 1 4 7l-4 4z" fill="#d65b80" stroke="#473345" stroke-width="2"/>',
key:'<circle cx="68" cy="58" r="6" fill="none" stroke="#e5c16d" stroke-width="4"/><path d="M74 58h15m-5 0v5m-5-5v4" stroke="#e5c16d" stroke-width="4" stroke-linecap="round"/>',
goggles:'<path d="M62 49q13-8 25 0l-2 8q-7 5-11-2-5 7-11 2z" fill="#b9e2e8" stroke="#394252" stroke-width="2.5"/><path d="M62 51h-4m29 0h4" stroke="#394252" stroke-width="2.5"/>'
};
function hair(p){if(p.hairStyle==='hat')return '<path d="M48 32q3-25 27-25 25 0 28 25z" fill="#5c4936" stroke="#342b2b" stroke-width="3"/><path d="M43 32h65" stroke="#342b2b" stroke-width="5" stroke-linecap="round"/>';if(p.hairStyle==='bun')return '<circle cx="75" cy="12" r="10" fill="'+p.hair+'"/><path d="M48 37q-3-29 27-29 29 0 27 29l-7-8H55z" fill="'+p.hair+'"/>';if(p.hairStyle==='swept')return '<path d="M48 38q-5-31 27-31 29 0 28 29-15-17-32-16-12 0-23 18z" fill="'+p.hair+'"/>';if(p.hairStyle==='curly')return '<path d="M48 37q-8-28 10-30 8-12 18-3 16-9 23 7 11 9 3 28l-9-8H56z" fill="'+p.hair+'"/>';if(p.hairStyle==='bob')return '<path d="M47 39q-5-34 28-34 34 0 29 39l-9 5-2-24H57l-2 24z" fill="'+p.hair+'"/>';return '<path d="M48 38 43 23l12 4 2-17 13 11 7-17 8 18 14-9-1 25z" fill="'+p.hair+'"/>'}
function renderSVG(id,opts={}){const p=roles.find(x=>x.id===id)||roles[0],size=opts.size||128;return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 190" width="'+size+'" height="'+size+'" role="img" aria-label="'+p.title+' character"><ellipse cx="75" cy="181" rx="36" ry="6" fill="#35263b" opacity=".16"/><g transform="translate(-18.75 0) scale(1.25 1)"><path d="M42 174 47 121q4-20 28-20 24 0 28 20l5 53z" fill="'+p.pants+'" stroke="#352b3a" stroke-width="3"/><path d="M38 176 42 122q5-23 33-23 28 0 33 23l4 54H92l-3-42H61l-3 42z" fill="'+p.shirt+'" stroke="#352b3a" stroke-width="3"/><path d="M52 67q-4-17 3-29 7-13 20-13t20 13q7 12 3 29l-5 18q-7 14-18 14T57 85z" fill="'+p.skin+'" stroke="#352b3a" stroke-width="3"/>'+hair(p)+'<path d="M62 57q4-3 8 0m11 0q4-3 8 0" fill="none" stroke="#352b3a" stroke-width="2.5" stroke-linecap="round"/><circle cx="67" cy="65" r="2.7" fill="#292332"/><circle cx="84" cy="65" r="2.7" fill="#292332"/><path d="M70 78q5 4 10 0" fill="none" stroke="#8c4f4d" stroke-width="2" stroke-linecap="round"/><path d="M49 116 37 143m64-27 12 27" stroke="'+p.skin+'" stroke-width="10" stroke-linecap="round"/><path d="M67 101h16l-8 12z" fill="#f2dfc5" opacity=".8"/></g><rect x="0" y="137" width="150" height="44" rx="10" fill="#fff" opacity="1" stroke="#34283d" stroke-width="2.5"/>'+(()=>{const words=p.title.split(' ');const lines=[];let line='';for(const word of words){if(line&&(line+' '+word).length>11){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);if(lines.length===1){const fs=lines[0].length>10?14.5:17;return '<text x="75" y="166" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+fs+'" font-weight="900" fill="#24172e">'+lines[0]+'</text>';}const fs=lines.some(x=>x.length>11)?12.5:14.5;return '<text x="75" y="156" text-anchor="middle" font-family="Arial,sans-serif" font-size="'+fs+'" font-weight="900" fill="#24172e"><tspan x="75" dy="0">'+lines[0]+'</tspan><tspan x="75" dy="16">'+lines.slice(1).join(' ')+'</tspan></text>';})()+'</svg>'}
root.MysteryGridCharacters=Object.freeze({roles,renderSVG,version:'1.0.2'});
})(window);