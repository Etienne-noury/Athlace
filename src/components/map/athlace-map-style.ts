// Fond de carte Athlace (style « Plans », clair), repris tel quel de la carte de Malo (Carte_Athlace_Rue.html, 17/12/2026).
// Moteur MapLibre GL, tuiles vectorielles OpenFreeMap (données OpenStreetMap, schéma OpenMapTiles), sans clé.
// Pour changer de fournisseur de tuiles (MapTiler, Stadia, hébergement Athlace…), modifier TILES et GLYPHS.
import type { StyleSpecification } from 'maplibre-gl';

export const TILES = 'https://tiles.openfreemap.org/planet';
export const GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf';
export const MAP_ATTRIBUTION = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributeurs OpenStreetMap</a>';

export function athlaceMapStyle(dk = false): StyleSpecification {
  const c=dk?{bg:'#2B2C30',wood:'#2C3A2E',grass:'#30392F',park:'#2D3D2F',water:'#15304B',wline:'#1C3A59',res:'#2F3035',hosp:'#3E2F34',school:'#3A3530',ind:'#303136',bld:'#3A3C42',bldE:'#4A4C53',cas:'#1C1D20',minor:'#46484E',sec:'#55575E',prim:'#6E664F',mw:'#8E7031',mwc:'#5F4A1E',rail:'#5A5C61',path:'#5E6066',bnd:'#7A7E86',txt:'#ECECEF',txt2:'#AEB2BA',halo:'#1E1F22',wtxt:'#7DA8D2',sand:'#3B382F',ice:'#3A3D44'}
   :{bg:'#F2EFE6',wood:'#CBE5BB',grass:'#DAEDCC',park:'#C6E6B3',water:'#A3D0F2',wline:'#8EC4EE',res:'#EDE9DF',hosp:'#F7DCDF',school:'#F2E6CC',ind:'#E8E5E0',bld:'#E2DED4',bldE:'#EEEAE2',cas:'#D7D0C1',minor:'#FFFFFF',sec:'#FFFFFF',prim:'#FFF0B0',mw:'#FFCF5A',mwc:'#E5AC37',rail:'#B7B2A8',path:'#D6CFBF',bnd:'#9E998D',txt:'#272B34',txt2:'#5C6270',halo:'#FFFFFF',wtxt:'#4581B5',sand:'#F2E7C9',ice:'#FFFFFF'};
  const N=['coalesce',['get','name:fr'],['get','name']],cls=['get','class'];
  const GR={mw:['motorway','trunk'],pri:['primary'],sec:['secondary','tertiary'],min:['minor'],svc:['service']};
  const Z=[5,8,10,12,15,18],TB={mw:[.4,.9,1.8,3,8,24],pri:[0,.6,1,2.5,7,20],sec:[0,0,.5,1.5,5,16],min:[0,0,0,.3,3,12],svc:[0,0,0,0,1.6,7]},ADD=[.5,.8,1,1.5,2,3];
  const width=(cas: boolean)=>['interpolate',['exponential',1.5],['zoom'],...Z.flatMap((z,j)=>[z,['match',cls,...Object.entries(GR).flatMap(([g,l])=>[l,cas?(TB[g][j]?TB[g][j]+ADD[j]:0):TB[g][j]]),0]])];
  const roadF=['match',cls,[...GR.mw,...GR.pri,...GR.sec,...GR.min,...GR.svc],true,false];
  const rank=['match',cls,GR.mw,5,GR.pri,4,GR.sec,3,GR.min,2,1];
  const lbl=(id: string,flt: unknown,size: unknown,font: string,color: string,extra: Record<string, unknown>={},minzoom=0,maxzoom=24)=>({id,type:'symbol',source:'omt','source-layer':'place',filter:flt,minzoom,maxzoom,
    layout:{'text-field':N,'text-font':[font],'text-size':size,'text-max-width':8,'symbol-sort-key':['get','rank'],...extra},paint:{'text-color':color,'text-halo-color':c.halo,'text-halo-width':1.6}});
  return{version:8,projection:{type:'globe'},glyphs:GLYPHS,
   sources:{omt:{type:'vector',url:TILES}},
   layers:[
    {id:'bg',type:'background',paint:{'background-color':c.bg}},
    {id:'landcover',type:'fill',source:'omt','source-layer':'landcover',paint:{'fill-color':['match',cls,'wood',c.wood,['grass','wetland'],c.grass,'sand',c.sand,'ice',c.ice,c.bg],'fill-opacity':['interpolate',['linear'],['zoom'],3,.5,9,1]}},
    {id:'landuse',type:'fill',source:'omt','source-layer':'landuse',minzoom:9,paint:{'fill-color':['match',cls,'hospital',c.hosp,['school','university','college','kindergarten'],c.school,['cemetery','stadium','pitch','playground'],c.grass,['industrial','railway'],c.ind,['residential','suburb','neighbourhood','quarter'],c.res,c.bg],'fill-opacity':['interpolate',['linear'],['zoom'],9,0,11,1]}},
    {id:'park',type:'fill',source:'omt','source-layer':'park',paint:{'fill-color':c.park}},
    {id:'water',type:'fill',source:'omt','source-layer':'water',filter:['!=',['get','brunnel'],'tunnel'],paint:{'fill-color':c.water}},
    {id:'waterway',type:'line',source:'omt','source-layer':'waterway',minzoom:8,filter:['!=',['get','brunnel'],'tunnel'],layout:{'line-cap':'round'},paint:{'line-color':c.water,'line-width':['interpolate',['exponential',1.5],['zoom'],8,['match',cls,'river',1,.3],14,['match',cls,'river',4,1.2],18,['match',cls,'river',14,4]]}},
    {id:'aeroway',type:'line',source:'omt','source-layer':'aeroway',minzoom:10,filter:['match',cls,['runway','taxiway'],true,false],paint:{'line-color':c.ind,'line-width':['interpolate',['exponential',1.5],['zoom'],10,1,16,30]}},
    {id:'building',type:'fill',source:'omt','source-layer':'building',minzoom:13.5,maxzoom:16,paint:{'fill-color':c.bld,'fill-outline-color':c.cas,'fill-opacity':['interpolate',['linear'],['zoom'],13.5,0,14.5,1]}},
    {id:'path',type:'line',source:'omt','source-layer':'transportation',minzoom:13,filter:['match',cls,['path','track'],true,false],paint:{'line-color':c.path,'line-width':['interpolate',['linear'],['zoom'],13,.6,18,2.2],'line-dasharray':[2,1.5]}},
    {id:'rail',type:'line',source:'omt','source-layer':'transportation',minzoom:9,filter:['match',cls,['rail','transit'],true,false],paint:{'line-color':c.rail,'line-width':['interpolate',['linear'],['zoom'],9,.5,16,2],'line-opacity':['case',['==',['get','brunnel'],'tunnel'],.3,1]}},
    {id:'road-casing',type:'line',source:'omt','source-layer':'transportation',minzoom:5,filter:roadF,layout:{'line-cap':'round','line-join':'round','line-sort-key':rank},paint:{'line-color':['match',cls,GR.mw,c.mwc,c.cas],'line-width':width(true),'line-opacity':['case',['==',['get','brunnel'],'tunnel'],.35,1]}},
    {id:'road',type:'line',source:'omt','source-layer':'transportation',minzoom:5,filter:roadF,layout:{'line-cap':'round','line-join':'round','line-sort-key':rank},paint:{'line-color':['match',cls,GR.mw,c.mw,GR.pri,c.prim,GR.sec,c.sec,c.minor],'line-width':width(false),'line-opacity':['case',['==',['get','brunnel'],'tunnel'],.5,1]}},
    {id:'building-3d',type:'fill-extrusion',source:'omt','source-layer':'building',minzoom:15,filter:['!=',['get','hide_3d'],true],paint:{'fill-extrusion-color':c.bldE,'fill-extrusion-height':['coalesce',['get','render_height'],6],'fill-extrusion-base':['coalesce',['get','render_min_height'],0],'fill-extrusion-opacity':['interpolate',['linear'],['zoom'],15,0,16,.92]}},
    {id:'boundary-country',type:'line',source:'omt','source-layer':'boundary',filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],paint:{'line-color':c.bnd,'line-width':['interpolate',['linear'],['zoom'],3,.6,10,1.6],'line-dasharray':[3,2]}},
    {id:'boundary-region',type:'line',source:'omt','source-layer':'boundary',minzoom:5,maxzoom:12,filter:['all',['==',['get','admin_level'],4],['!=',['get','maritime'],1]],paint:{'line-color':c.bnd,'line-opacity':.45,'line-width':1,'line-dasharray':[1,2]}},
    {id:'water-name',type:'symbol',source:'omt','source-layer':'water_name',minzoom:3,layout:{'text-field':N,'text-font':['Noto Sans Italic'],'text-size':['interpolate',['linear'],['zoom'],3,11,12,14],'text-max-width':7,'text-letter-spacing':.05},paint:{'text-color':c.wtxt,'text-halo-color':c.water,'text-halo-width':1}},
    {id:'road-name',type:'symbol',source:'omt','source-layer':'transportation_name',minzoom:13,filter:['match',cls,['rail','transit','path','track'],false,true],layout:{'symbol-placement':'line','text-field':N,'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],13,10,18,14],'text-rotation-alignment':'map'},paint:{'text-color':c.txt2,'text-halo-color':c.halo,'text-halo-width':1.6}},
    {id:'housenumber',type:'symbol',source:'omt','source-layer':'housenumber',minzoom:17.5,layout:{'text-field':['get','housenumber'],'text-font':['Noto Sans Regular'],'text-size':10},paint:{'text-color':c.txt2,'text-halo-color':c.halo,'text-halo-width':1}},
    lbl('place-quarter',['match',cls,['suburb','quarter','neighbourhood'],true,false],['interpolate',['linear'],['zoom'],12,11,16,14],'Noto Sans Regular',c.txt2,{},12),
    lbl('place-village',['match',cls,['village','hamlet'],true,false],['interpolate',['linear'],['zoom'],10,10.5,15,14],'Noto Sans Regular',c.txt,{},10),
    lbl('place-town',['==',cls,'town'],['interpolate',['linear'],['zoom'],7,11,14,17],'Noto Sans Regular',c.txt,{},7),
    lbl('place-city',['==',cls,'city'],['interpolate',['linear'],['zoom'],4,11,8,15,13,21],'Noto Sans Bold',c.txt,{},4),
    lbl('place-country',['==',cls,'country'],['interpolate',['linear'],['zoom'],1,10,5,15],'Noto Sans Bold',c.txt2,{'text-transform':'none'},0,6),
   ]} as unknown as StyleSpecification;
}
