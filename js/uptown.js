export const canyonClub={
 id:'canyon-club',name:'Juniper Canyon Club',short:'Juniper Club',courses:['juniper'],
 x:341,z:-520,w:24,d:14,tone:'#8b614b',start:[286,-451],
 via:[[312,-463],[339,-480],[341,-500]],lot:{x:341,z:-500,w:25,d:14}
};
export const lakeClub={
 id:'lake-club',name:'Silverlake Lodge',short:'Silverlake',courses:['silverlake'],
 x:153,z:-645,w:26,d:14,tone:'#53736f',start:[286,-451],
 via:[[272,-452],[260,-476],[232,-505],[207,-552],[170,-592],[153,-624]],
 lot:{x:153,z:-624,w:28,d:15}
};
export const northernVenues=[
 {id:'juniper-motors',name:'Juniper Motor Exchange',short:'Juniper Motors',service:'motors',
  x:286,z:-470,w:21,d:12,tone:'#8a6c56',start:[327,-250],
  via:[[341,-253],[342,-279],[322,-285],[311,-307],[310,-320],[303,-369],[280,-413],[286,-451]],lot:{x:286,z:-451,w:25,d:14}},
 canyonClub,
 {id:'canyon-supply',name:'Canyon Supply',short:'Canyon Supply',stock:['tm-mg4','sm-c130','studio-links'],
  x:372,z:-510,w:17,d:11,tone:'#946f57',start:[341,-500],
  via:[[352,-489],[368,-491],[372,-492]],lot:{x:372,z:-492,w:20,d:12}},
 lakeClub,
 {id:'silverlake-market',name:'Silverlake Market',short:'Lake Market',type:'market',
  x:117,z:-638,w:18,d:12,tone:'#637566',start:[153,-624],
  via:[[135,-615],[119,-620],[117,-621]],lot:{x:117,z:-621,w:24,d:11}},
 {id:'silverlake-fit',name:'Lakeside Club Fitting',short:'Lake Fitting',service:'fitting',stock:['pg-s159','studio-links'],
  x:205,z:-591,w:19,d:13,tone:'#517478',start:[184,-575],
  via:[[194,-570],[205,-573]],lot:{x:205,z:-573,w:21,d:12}},
 {id:'juniper-garage',name:'Juniper Service Garage',short:'Juniper Garage',service:'garage',
  x:222,z:-424,w:18,d:12,tone:'#7e6d61',start:[245,-426],via:[[240,-409],[222,-407]],
  lot:{x:222,z:-407,w:18,d:10}},
 {id:'silverlake-inn',name:'Silverlake Inn',short:'Lake Inn',service:'hotel',
  x:229,z:-638,w:22,d:13,tone:'#6f7f74',start:[215,-616],via:[[226,-613],[229,-619]],
  lot:{x:229,z:-619,w:24,d:13}},
 {id:'highway-welcome',name:'Highway Visitor Center',short:'Visitor Center',service:'info',
  x:89,z:-453,w:16,d:12,tone:'#797760',start:[65,-445],via:[[78,-437],[89,-437]],
  lot:{x:89,z:-437,w:19,d:10}},
 {id:'highway-cafe',name:'North Highway Café',short:'Highway Café',type:'market',
  x:56,z:-343,w:16,d:11,tone:'#806956',start:[81,-339],via:[[72,-328],[56,-327]],
  lot:{x:56,z:-327,w:20,d:10}}
];
export const northernRoads=[
 {path:[[280,-413],[245,-426],[229,-457],[241,-483],[260,-476]]},
 {path:[[207,-552],[227,-559],[230,-591],[215,-616],[177,-632],[153,-624]]},
 {path:[[153,-624],[133,-598],[109,-574],[77,-526],[65,-445],[81,-339],[80,-254],[92,-171],[118,-111]]}
];
export function northernName(x,z){
 if(z<-545)return 'Silverlake';
 if(z<-405)return 'Juniper Canyon';
 if(z<-300)return 'Northern Highway';
 return null;
}
export function northernResidents(){
 return [
  ['Sage',281,-460],['Cora',292,-461],['Jae',333,-507],['Dana',350,-505],
  ['Flynn',372,-503],['Mei',364,-503],['Rowan',115,-631],['Bea',124,-631],
  ['Kai',145,-636],['Elle',163,-636],['Parker',198,-583],['Inez',213,-583]
 ].map(([name,x,z],i)=>({name,x,z,patrol:.65,phase:i*1.4,
  line:i<6?'Juniper Canyon Club is open for tee times. Follow the highway northwest to Silverlake.':'Silverlake Lodge hosts the Reservoir course. The market and fitting shop are on the local roads.'
 }));
}

export function northernScenery(group,{box,part,mat,sign,three:T}){
 box(group,325,-.016,-438,180,.022,191,'#a49571');
 box(group,154,-.015,-607,155,.023,139,'#738874');
 box(group,83,.008,-642,50,.035,93,'#5b8c99');
 box(group,109,.023,-642,4,.045,84,'#adab88');
 for(let i=0;i<16;i++){
  const z=-370-i*7.2,x=355+(i%5)*9;
  const rock=part(group,new T.DodecahedronGeometry(1,0),mat(i%2?'#aa795f':'#916b58'),x,1.1,z);
  rock.scale.set(2.7+i%4,1.8+i%3*.65,2+i%5*.65);
  rock.rotation.y=i*.53;
 }
 for(let i=0;i<20;i++){
  const x=62+(i%5)*11,z=-565-Math.floor(i/5)*12;
  box(group,x,.86,z,.28,1.72,.26,'#5e5442');
  const crown=part(group,new T.ConeGeometry(1.35,3.4,8),mat(i%2?'#495f50':'#546956'),x,2.3,z);
  crown.rotation.y=i*.36;
 }
 for(const [name,x,z] of [['JUNIPER CANYON',289,-399],['SILVERLAKE',227,-514]]){
  box(group,x,1.5,z,.17,3,.17,'#5a625f');
  sign(group,name,x,2.65,z+.11,7.1,.75,'#3d524f','#eee7d6');
 }
}
export const lakeWater=(x,z)=>x>57&&x<108&&z>-689&&z<-596;
