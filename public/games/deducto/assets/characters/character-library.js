/* Deducto Character Library
 * Extracts individual transparent character sprites from the approved 5x5 sheets.
 * Source artwork: /games/deducto/assets/characters/
 */
(function(root){
  'use strict';

  const SHEETS = {
    female: '/games/deducto/assets/characters/Deducto_Female_Characters_Transparent.webp',
    male: '/games/deducto/assets/characters/Deducto_Male_Characters_Transparent.webp'
  };
  const GRID = { columns: 5, rows: 5, width: 160, height: 220 };
  const characters = new Map();
  let loaded = false;

  function loadImage(src){
    return new Promise((resolve,reject)=>{
      const image = new Image();
      image.onload = ()=>resolve(image);
      image.onerror = ()=>reject(new Error('Unable to load character sheet: '+src));
      image.src = src;
    });
  }

  function trimCanvas(source){
    const ctx = source.getContext('2d',{willReadFrequently:true});
    const {width,height}=source;
    const pixels=ctx.getImageData(0,0,width,height).data;
    let minX=width,minY=height,maxX=-1,maxY=-1;
    for(let y=0;y<height;y++){
      for(let x=0;x<width;x++){
        if(pixels[(y*width+x)*4+3]>12){
          if(x<minX)minX=x;
          if(y<minY)minY=y;
          if(x>maxX)maxX=x;
          if(y>maxY)maxY=y;
        }
      }
    }
    if(maxX<minX||maxY<minY)return source;
    const pad=4;
    minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);
    maxX=Math.min(width-1,maxX+pad);maxY=Math.min(height-1,maxY+pad);
    const trimmed=document.createElement('canvas');
    trimmed.width=maxX-minX+1;trimmed.height=maxY-minY+1;
    trimmed.getContext('2d').drawImage(source,minX,minY,trimmed.width,trimmed.height,0,0,trimmed.width,trimmed.height);
    return trimmed;
  }

  async function extractGender(gender,src){
    const sheet=await loadImage(src);
    if(sheet.naturalWidth!==800||sheet.naturalHeight!==1100){
      throw new Error(gender+' character sheet must be 800 × 1100 pixels; received '+sheet.naturalWidth+' × '+sheet.naturalHeight+'.');
    }
    for(let row=0;row<GRID.rows;row++){
      for(let column=0;column<GRID.columns;column++){
        const index=row*GRID.columns+column+1;
        const tile=document.createElement('canvas');
        tile.width=GRID.width;tile.height=GRID.height;
        tile.getContext('2d').drawImage(
          sheet,
          column*GRID.width,row*GRID.height,GRID.width,GRID.height,
          0,0,GRID.width,GRID.height
        );
        const sprite=trimCanvas(tile);
        const id=gender+'-'+String(index).padStart(2,'0');
        characters.set(id,Object.freeze({
          id,
          gender,
          index,
          row:row+1,
          column:column+1,
          src:sprite.toDataURL('image/png'),
          width:sprite.width,
          height:sprite.height
        }));
      }
    }
  }

  const ready=Promise.all([
    extractGender('female',SHEETS.female),
    extractGender('male',SHEETS.male)
  ]).then(()=>{
    loaded=true;
    return getAll();
  });

  function get(id){return characters.get(id)||null;}
  function getAll(){return [...characters.values()];}
  function getByGender(gender){return getAll().filter(person=>person.gender===gender);}
  function getRandom(options={}){
    const excluded=new Set(options.exclude||[]);
    const pool=getAll().filter(person=>
      (!options.gender||person.gender===options.gender)&&!excluded.has(person.id)
    );
    if(!pool.length)return null;
    const random=typeof options.random==='function'?options.random:Math.random;
    return pool[Math.floor(random()*pool.length)];
  }
  function getRandomSet(count,options={}){
    const excluded=new Set(options.exclude||[]);
    const pool=getAll().filter(person=>
      (!options.gender||person.gender===options.gender)&&!excluded.has(person.id)
    );
    const random=typeof options.random==='function'?options.random:Math.random;
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    return pool.slice(0,Math.max(0,count));
  }

  root.DeductoCharacters=Object.freeze({
    version:'1.0.0',
    grid:Object.freeze({...GRID}),
    ready,
    get,
    getAll,
    getByGender,
    getRandom,
    getRandomSet,
    get loaded(){return loaded;}
  });
})(window);
