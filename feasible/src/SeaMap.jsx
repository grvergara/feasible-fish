import React from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const SeaMap = () => {
  const center = [37.87, -122.50]; // Otis Redding Dock
  const zoom = 12;

  return (
    <MapContainer center={center} zoom={zoom} style={{ height: "100%", width: "100%" }}
    scrollWheelZoom={false}
    >
     
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        provider="OpenStreetMap.Mapnik"
      />
    </MapContainer>
  );
};

export default SeaMap;
