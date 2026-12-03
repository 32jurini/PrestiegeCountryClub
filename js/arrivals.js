// Each entry is also a physical display item in the corresponding shop.
const caps=[
 ['nike-club-chalk','Nike','Dri-FIT Club','Chalk','#ede8dd'],
 ['nike-club-spruce','Nike','Dri-FIT Club','Spruce','#2e6353'],
 ['nike-club-clay','Nike','Dri-FIT Club','Clay','#ad604e'],
 ['adidas-tour-ink','adidas','Tour Snapback','Ink','#1e3348'],
 ['adidas-tour-linen','adidas','Tour Snapback','Linen','#d9cfad'],
 ['adidas-tour-pine','adidas','Tour Snapback','Pine','#34574b'],
 ['pcc-crest-blue','','Member crest cap','Harbor blue','#457585'],
 ['pcc-crest-cream','','Member crest cap','Ivory','#eee4c8'],
 ['ping-tour-cap','PING','Tour cap','Charcoal','#41464a'],
 ['tm-tour-cap','TaylorMade','Tour cap','White','#edece5'],
 ['cw-tour-cap','Callaway','Tour cap','Navy','#26374b']
].map(([id,brand,line,shade,color])=>({id,brand,slot:'cap',name:[brand||'Prestiege',line].join(' ')+' · '+shade,color,price:95,detail:'Curved bill and a six-panel crown with the front '+(brand||'club')+' mark. '+shade+' game colorway.'}));
const clubs=[
 ['tm-mg4','TaylorMade','Milled Grind 4 wedges','wedge',405,1.045],
 ['tm-spider-x','TaylorMade','Spider Tour X','putter',485,1.055],
 ['cw-opus','Callaway','Opus wedges','wedge',395,1.045],
 ['pg-s159','PING','s159 wedges','wedge',400,1.045],
 ['studio-bronze','','Foundry bronze wedges','wedge',215,1.04],
 ['studio-links','','Links mid-mallet putter','putter',285,1.055]
].map(([id,brand,line,slot,price,factor])=>({id,brand,slot,name:(brand?brand+' ':'')+line,price,factor,detail:'Club fitting · '+Math.round((factor-1)*1000)/10+'% more ball speed than the starter '+(slot==='putter'?'putter.':'wedges.')}));
const balls=[
 ['tm-tp5','TaylorMade','TP5','#fcf9ed',85],
 ['cw-supersoft','Callaway','Supersoft','#f5ef60',65],
 ['titleist-pro-v1x','Titleist','Pro V1x','#fffdf5',85],
 ['pcc-river','','River blue','#76cde5',45]
].map(([id,brand,line,color,price])=>({id,slot:'ball',brand,name:(brand?brand+' ':'')+line,stamp:brand||'Prestiege',line:line.toUpperCase(),color,price,detail:'A sleeve of stamped golf balls. Equipping the sleeve changes the ball you see at address and in flight.'}));
const bags=[
 ['sm-c130','Sun Mountain','C-130','cart','#2f424e',335],
 ['sm-h2no','Sun Mountain','H2NO C-130','cart','#56716a',365],
 ['pg-hoofer-lite','PING','Hoofer Lite','stand','#785f45',285],
 ['pcc-links-bag','Prestiege','Links staff bag','staff','#a48a67',305]
].map(([id,brand,line,style,color,price])=>({id,slot:'bag',brand,name:brand+' '+line,style,color,price,detail:'A '+style+' bag for the walk from your locker to the first tee.'}));
export const arrivals=[...caps,...clubs,...balls,...bags].map(item=>({...item,arrival:true}));
export const provisions=[
 {id:'dog-treat',name:'Dog biscuits',price:5,color:'#bb8455',detail:'A packet of biscuits for your dog at home.'},
 {id:'market-apple',name:'Orchard apple',price:3,color:'#b94d39',detail:'A crisp red apple from the produce counter.'},
 {id:'market-water',name:'Spring water',price:4,color:'#769fae',detail:'A chilled bottle of still water for your next round.'},
 {id:'market-trail',name:'Trail mix',price:6,color:'#abb276',detail:'A resealable pack of almonds, raisins and pumpkin seeds.'},
 {id:'market-orange',name:'Navel orange',price:3,color:'#e28f37',detail:'A sweet orange from the citrus stand.'},
 {id:'market-pear',name:'Bartlett pear',price:4,color:'#a9ab56',detail:'A ripe green pear from the produce stand.'},
 {id:'market-coffee',name:'Cold brew',price:7,color:'#735842',detail:'A chilled bottle of unsweetened cold-brew coffee.'},
 {id:'market-granola',name:'Maple granola',price:6,color:'#bd9270',detail:'A pouch of toasted oats and maple granola.'},
 {id:'market-bar',name:'Honey oat bar',price:5,color:'#b78b4a',detail:'Rolled oats and honey in a pocket-size wrapper.'}
].map(item=>({...item,slot:'provision'}));
