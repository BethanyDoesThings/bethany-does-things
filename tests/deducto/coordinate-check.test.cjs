'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const page=fs.readFileSync(path.join(__dirname,'../../public/games/deducto/saved-board-placement-test.html'),'utf8');
// Run the page's own coordinate check against sample text.
const statement=page.match(/const noCoordinates=.*?;\n/);
const noCoordinates=(clue,story='')=>new Function('currentInvestigation',statement[0]+'return noCoordinates;')({clues:[{text:clue}],story});

test('clue or story text containing a board coordinate is rejected',()=>{
 assert.ok(statement,'the check must exist in the page');
 assert.equal(noCoordinates('Ada was in F11.'),false);
 assert.equal(noCoordinates('Ada was north of the desk.','Meet at AB7.'),false);
});
test('ordinary clue text is accepted',()=>{
 assert.equal(noCoordinates('Ada was diagonally adjacent to the desk.','A serious incident has occurred.'),true);
});
