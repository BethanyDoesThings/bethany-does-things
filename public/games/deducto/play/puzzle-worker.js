'use strict';
// Makes puzzles in the background so the page never freezes.
self.window=self;
importScripts('../assets/investigation-object-library.js','../assets/characters/character-profile-generator.js','../validators/character-placement.js','../validators/spatial-relations.js','../validators/occupancy.js','../validators/investigation-solver.js','../validators/investigation-truth-check.js','boards.js','puzzle.js');
self.onmessage=e=>{try{self.postMessage({id:e.data.id,puzzle:self.DeductoPlayPuzzle.make(e.data.options)});}catch(error){self.postMessage({id:e.data.id,error:error.message});}};
