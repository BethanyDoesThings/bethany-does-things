/* Deducto Character Profile Generator
 * Creates distinct investigation identities while preserving stable internal IDs
 * used by placement and clue logic.
 */
(function(root){
  'use strict';

  const FIRST_NAMES={
    female:['Amelia','Beatrice','Camille','Daphne','Eleanor','Freya','Genevieve','Harriet','Iris','Josephine','Katherine','Lydia','Margot','Nadia','Olive','Penelope','Quinn','Rosalie','Simone','Thea','Vivienne','Willa','Zara','Audrey','Clara','Delilah','Estelle','Florence','Georgia','Hazel'],
    male:['Adrian','Benedict','Callum','Desmond','Edmund','Felix','Graham','Hugo','Isaac','Julian','Kenneth','Laurence','Malcolm','Nathaniel','Oscar','Percival','Quentin','Rupert','Sebastian','Theodore','Victor','Wesley','Xavier','Arthur','Calvin','Dominic','Elliot','Francis','Gideon','Henry']
  };
  const LAST_NAMES=['Alder','Briar','Caldwell','Davenport','Ellery','Fairchild','Graves','Hawthorne','Ingram','Jasper','Kingsley','Lockwood','Marlowe','Northcott','Pemberton','Quill','Rutherford','Sinclair','Thorne','Underwood','Vaughn','Whitaker','Ashford','Blackwell','Carmichael','Delaney','Everett','Finch','Gallagher','Hollis','Mercer','Redwood','Sterling','Winslow'];
  const OCCUPATIONS=[
    'Antique Dealer','Architect','Art Conservator','Botanist','Chef','Clockmaker',
    'Curator','Detective Inspector','Event Planner','Financial Adviser','Florist',
    'Forensic Analyst','Garden Designer','Historian','Jeweller','Journalist',
    'Librarian','Mechanic','Medical Researcher','Museum Guide','Musician',
    'Photographer','Professor','Restoration Specialist','Security Consultant',
    'Travel Writer','Veterinarian','Watchmaker','Winemaker','Wildlife Biologist'
  ];

  function shuffle(items,random){
    const result=[...items];
    for(let i=result.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }

  function generateSet(count,characterLibrary,options={}){
    if(!characterLibrary||typeof characterLibrary.getRandomSet!=='function'){
      throw new Error('Deducto character artwork library is required.');
    }
    const random=typeof options.random==='function'?options.random:Math.random;
    const sprites=characterLibrary.getRandomSet(count,{random});
    if(sprites.length<count)throw new Error('Not enough unique character portraits are available.');
    const occupations=shuffle(OCCUPATIONS,random).slice(0,count);
    const usedNames=new Set();
    return sprites.map((sprite,index)=>{
      const pool=FIRST_NAMES[sprite.gender]||FIRST_NAMES.female;
      let name='';
      for(let attempt=0;attempt<100;attempt++){
        const first=pool[Math.floor(random()*pool.length)];
        const last=LAST_NAMES[Math.floor(random()*LAST_NAMES.length)];
        const candidate=first+' '+last;
        if(!usedNames.has(candidate)){name=candidate;usedNames.add(candidate);break;}
      }
      if(!name)throw new Error('Unable to create unique character names.');
      return Object.freeze({
        name,
        occupation:occupations[index],
        gender:sprite.gender,
        spriteId:sprite.id
      });
    });
  }

  root.DeductoCharacterProfiles=Object.freeze({
    version:'1.0.0',
    generateSet
  });
})(window);
