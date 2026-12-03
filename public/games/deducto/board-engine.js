(function(root){
'use strict';

function createEngine(config){
  const rows=config.rows, columns=config.columns, cells=config.cells, people=config.people;
  const byKey=new Map(cells.map(cell=>[cell.row+','+cell.column,cell]));
  const state={confirmed:{},possible:{},manualXs:new Set()};

  function cellAt(index){return cells[index]||null;}
  function positionKey(row,column){return row+','+column;}
  function confirmedAt(row,column,exceptId=null){
    return Object.entries(state.confirmed).find(([id,p])=>id!==exceptId&&p.row===row&&p.column===column)||null;
  }
  function isAutoExcluded(row,column,exceptId=null){
    return Object.entries(state.confirmed).some(([id,p])=>id!==exceptId&&(p.row===row||p.column===column));
  }
  function canUse(personId,index){
    const cell=cellAt(index), person=people.find(p=>p.id===personId);
    if(!cell||!person||cell.blocked)return false;
    if(confirmedAt(cell.row,cell.column,personId))return false;
    if(isAutoExcluded(cell.row,cell.column,personId))return false;
    return true;
  }
  function togglePossible(personId,index){
    if(state.confirmed[personId]||!canUse(personId,index))return {ok:false,reason:'That square is occupied or excluded by a confirmed character.'};
    const set=state.possible[personId]||(state.possible[personId]=new Set());
    if(set.has(index))set.delete(index);else set.add(index);
    if(!set.size)delete state.possible[personId];
    return {ok:true,marked:!!state.possible[personId]?.has(index)};
  }
  function confirm(personId,index){
    if(state.confirmed[personId])return {ok:false,reason:'Unconfirm this character before moving them.'};
    if(!canUse(personId,index))return {ok:false,reason:'That square is occupied or excluded by a confirmed character.'};
    const cell=cellAt(index);
    state.confirmed[personId]={row:cell.row,column:cell.column,roomId:cell.roomId};
    delete state.possible[personId];
    for(const x of [...state.manualXs]){
      const r=Math.floor(x/columns),c=x%columns;
      if(r===cell.row||c===cell.column)state.manualXs.delete(x);
    }
    return {ok:true};
  }
  function unconfirm(personId){
    if(!state.confirmed[personId])return {ok:false,reason:'This character is not confirmed.'};
    delete state.confirmed[personId];
    delete state.possible[personId];
    return {ok:true};
  }
  function toggleManualX(index){
    const cell=cellAt(index);
    if(!cell||cell.blocked||confirmedAt(cell.row,cell.column)||isAutoExcluded(cell.row,cell.column))return {ok:false};
    if(state.manualXs.has(index))state.manualXs.delete(index);else state.manualXs.add(index);
    return {ok:true,marked:state.manualXs.has(index)};
  }
  function status(index){
    const cell=cellAt(index);if(!cell)return {kind:'void'};
    const occupant=Object.entries(state.confirmed).find(([,p])=>p.row===cell.row&&p.column===cell.column);
    if(occupant)return {kind:'confirmed',personId:occupant[0]};
    if(isAutoExcluded(cell.row,cell.column))return {kind:'automatic-x'};
    if(state.manualXs.has(index))return {kind:'manual-x'};
    const possible=Object.entries(state.possible).filter(([,set])=>set.has(index)).map(([id])=>id);
    return possible.length?{kind:'possible',personIds:possible}:{kind:'empty'};
  }
  function check(solution){
    const ids=people.map(p=>p.id);
    const confirmedIds=Object.keys(state.confirmed);
    if(confirmedIds.length!==ids.length)return {ok:false,complete:false,message:'Confirm a position for every character before checking.'};
    const rowSet=new Set(),colSet=new Set();
    for(const id of ids){
      const p=state.confirmed[id];
      if(!p)return {ok:false,complete:false,message:'A character still needs a confirmed position.'};
      if(rowSet.has(p.row)||colSet.has(p.column))return {ok:false,complete:true,message:'Two confirmed characters share a row or column.'};
      rowSet.add(p.row);colSet.add(p.column);
    }
    const correct=ids.every(id=>state.confirmed[id].row===solution[id].row&&state.confirmed[id].column===solution[id].column);
    const roomCounts={};
    ids.forEach(id=>{const room=state.confirmed[id].roomId;roomCounts[room]=(roomCounts[room]||0)+1;});
    const pairRooms=Object.entries(roomCounts).filter(([,count])=>count===2);
    const otherRooms=Object.values(roomCounts).filter(count=>count===1);
    const roomRuleValid=pairRooms.length===1&&otherRooms.length===4&&Object.values(roomCounts).every(count=>count===1||count===2);
    return {ok:correct&&roomRuleValid,complete:true,correct,roomRuleValid,message:correct&&roomRuleValid?'All six placements match the test solution.':'Some placements are not correct. Review your deductions and try again.'};
  }
  function reset(){state.confirmed={};state.possible={};state.manualXs.clear();}
  function snapshot(){
    return {confirmed:{...state.confirmed},possible:Object.fromEntries(Object.entries(state.possible).map(([id,set])=>[id,[...set]])),manualXs:[...state.manualXs]};
  }
  return Object.freeze({rows,columns,cells,people,state,canUse,togglePossible,confirm,unconfirm,toggleManualX,isAutoExcluded,status,check,reset,snapshot,positionKey,byKey});
}
root.DeductoBoardEngine=Object.freeze({createEngine,version:'0.1.0'});
})(window);
