/** Display-only inset. Source coordinates, provincial IDs and data stay intact. */
export function provincialInset(source:GeoJSON.FeatureCollection):GeoJSON.FeatureCollection {
  return {...source,features:source.features.map(feature=>{
    if(!["35","38"].includes(feature.properties?.province_code))return feature;
    const translate=(ring:GeoJSON.Position[])=>ring.map(([x,y])=>[x+7,y+6]);
    const geometry=feature.geometry.type==="MultiPolygon"?{...feature.geometry,coordinates:feature.geometry.coordinates.map(p=>p.map(translate))}:feature.geometry.type==="Polygon"?{...feature.geometry,coordinates:feature.geometry.coordinates.map(translate)}:feature.geometry;
    return {...feature,geometry};
  })};
}
