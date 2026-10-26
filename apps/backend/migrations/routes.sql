INSERT INTO "Route" (
  "id",
  "name",
  "origin",
  "originLat",
  "originLng",
  "destination",
  "destinationLat",
  "destinationLng",
  "distanceKm",
  "estimatedTime",
  "tripMode",
  "allowBoth",
  "costPerSeat",
  "createdAt",
  "updatedAt"
) VALUES
-- LIMA
(gen_random_uuid(), 'Lima-Ica', 'Lima', -12.0464, -77.0428, 'Ica', -14.0678, -75.7286, 300, 4, 'QUICK', false, 4, now(), now()),
(gen_random_uuid(), 'Lima-Pisco', 'Lima', -12.0464, -77.0428, 'Pisco', -13.7103, -76.2054, 235, 3, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Lima-Chincha', 'Lima', -12.0464, -77.0428, 'Chincha', -13.4099, -76.1326, 220, 3, 'QUICK', false, 4, now(), now()),
(gen_random_uuid(), 'Lima-Huacho', 'Lima', -12.0464, -77.0428, 'Huacho', -11.1067, -77.6050, 150, 2, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Lima-Huaral', 'Lima', -12.0464, -77.0428, 'Huaral', -11.4950, -77.2078, 80, 1, 'QUICK', false, 4, now(), now()),

-- ICA
(gen_random_uuid(), 'Ica-Nazca', 'Ica', -14.0678, -75.7286, 'Nazca', -14.8333, -74.9389, 140, 2, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Ica-Pisco', 'Ica', -14.0678, -75.7286, 'Pisco', -13.7103, -76.2054, 75, 1, 'QUICK', false, 4, now(), now()),

-- AREQUIPA
(gen_random_uuid(), 'Arequipa-Camana', 'Arequipa', -16.4090, -71.5375, 'Camana', -16.6228, -72.7111, 170, 3, 'QUICK', false, 4, now(), now()),
(gen_random_uuid(), 'Arequipa-Moquegua', 'Arequipa', -16.4090, -71.5375, 'Moquegua', -17.1931, -70.9350, 230, 4, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Arequipa-Tacna', 'Arequipa', -16.4090, -71.5375, 'Tacna', -18.0066, -70.2463, 380, 6, 'QUICK', false, 4, now(), now()),

-- CUSCO
(gen_random_uuid(), 'Cusco-Urubamba', 'Cusco', -13.5319, -71.9675, 'Urubamba', -13.3044, -72.1158, 75, 2, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Cusco-Ollantaytambo', 'Cusco', -13.5319, -71.9675, 'Ollantaytambo', -13.2586, -72.2647, 90, 2, 'QUICK', false, 4, now(), now()),
(gen_random_uuid(), 'Cusco-Puno', 'Cusco', -13.5319, -71.9675, 'Puno', -15.8402, -70.0219, 390, 7, 'RESERVED', false, 4, now(), now()),

-- NORTE
(gen_random_uuid(), 'Trujillo-Chiclayo', 'Trujillo', -8.1091, -79.0215, 'Chiclayo', -6.7714, -79.8409, 210, 3, 'QUICK', false, 4, now(), now()),
(gen_random_uuid(), 'Chiclayo-Piura', 'Chiclayo', -6.7714, -79.8409, 'Piura', -5.1945, -80.6328, 210, 3, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Piura-Tumbes', 'Piura', -5.1945, -80.6328, 'Tumbes', -3.5669, -80.4515, 280, 4, 'QUICK', false, 4, now(), now()),

-- CENTRO
(gen_random_uuid(), 'Huancayo-Lima', 'Huancayo', -12.0651, -75.2049, 'Lima', -12.0464, -77.0428, 300, 6, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Huancayo-Ayacucho', 'Huancayo', -12.0651, -75.2049, 'Ayacucho', -13.1588, -74.2230, 240, 6, 'QUICK', false, 4, now(), now()),

-- SUR ORIENTE
(gen_random_uuid(), 'Ayacucho-Cusco', 'Ayacucho', -13.1588, -74.2230, 'Cusco', -13.5319, -71.9675, 320, 7, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Puerto Maldonado-Cusco', 'Puerto Maldonado', -12.5933, -69.1891, 'Cusco', -13.5319, -71.9675, 480, 10, 'RESERVED', false, 4, now(), now()),

-- SELVA
(gen_random_uuid(), 'Tarapoto-Moyobamba', 'Tarapoto', -6.4833, -76.3667, 'Moyobamba', -6.0342, -76.9717, 30, 1, 'QUICK', false, 4, now(), now()),
(gen_random_uuid(), 'Pucallpa-Tingo Maria', 'Pucallpa', -8.3791, -74.5539, 'Tingo Maria', -9.2953, -75.9950, 250, 6, 'RESERVED', false, 4, now(), now()),
(gen_random_uuid(), 'Iquitos-Nauta', 'Iquitos', -3.7491, -73.2538, 'Nauta', -4.5086, -73.5786, 95, 2, 'RESERVED', false, 4, now(), now());
