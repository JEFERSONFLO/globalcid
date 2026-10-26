--
-- PostgreSQL database dump
--

\restrict U2OA1O7hz2HZnkIkcN0WCMcE2gQwYCmyyahFtipaYhAuYytZama3d9sLZMUHKqN

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: Route; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Route" VALUES ('01e9043f-76ae-405a-909b-ae2dfddbaced', 'Lima-Ica', 'Lima', -12.0464, -77.0428, 'Ica', -14.0678, -75.7286, 300, 4, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('f5c3d18a-511e-466b-8fa8-9cdfdfe45c8d', 'Lima-Pisco', 'Lima', -12.0464, -77.0428, 'Pisco', -13.7103, -76.2054, 235, 3, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('376a22c8-1ce9-4d6a-ac90-2d4ffbdb81d5', 'Lima-Chincha', 'Lima', -12.0464, -77.0428, 'Chincha', -13.4099, -76.1326, 220, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('804be847-d811-4b18-b36b-3b815d7c807d', 'Lima-Huacho', 'Lima', -12.0464, -77.0428, 'Huacho', -11.1067, -77.605, 150, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('1608ca03-6b07-40ae-9126-3321366a4fd8', 'Lima-Huaral', 'Lima', -12.0464, -77.0428, 'Huaral', -11.495, -77.2078, 80, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('46309c12-7be3-4600-9a54-b6edf91facad', 'Ica-Nazca', 'Ica', -14.0678, -75.7286, 'Nazca', -14.8333, -74.9389, 140, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('8c57ca04-690b-4446-8c0b-ec3fd372ab4b', 'Ica-Pisco', 'Ica', -14.0678, -75.7286, 'Pisco', -13.7103, -76.2054, 75, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('13c52948-2203-4e10-86d3-e6c759ca8c7b', 'Arequipa-Camana', 'Arequipa', -16.409, -71.5375, 'Camana', -16.6228, -72.7111, 170, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('6f50e08d-9c26-449c-8264-4b447c037019', 'Arequipa-Moquegua', 'Arequipa', -16.409, -71.5375, 'Moquegua', -17.1931, -70.935, 230, 4, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('484ff1df-3489-4b68-807c-c3b3fab994d8', 'Arequipa-Tacna', 'Arequipa', -16.409, -71.5375, 'Tacna', -18.0066, -70.2463, 380, 6, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('406803d7-d63e-463d-b353-2b9cbcafb482', 'Cusco-Urubamba', 'Cusco', -13.5319, -71.9675, 'Urubamba', -13.3044, -72.1158, 75, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('a151e831-f9a7-4925-8c5e-657c33ed62a5', 'Cusco-Ollantaytambo', 'Cusco', -13.5319, -71.9675, 'Ollantaytambo', -13.2586, -72.2647, 90, 2, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('129b6fc4-6d55-4ba3-9070-72b8ae6b5197', 'Cusco-Puno', 'Cusco', -13.5319, -71.9675, 'Puno', -15.8402, -70.0219, 390, 7, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('6658d3d1-4874-465e-92a8-c1df47deaddc', 'Trujillo-Chiclayo', 'Trujillo', -8.1091, -79.0215, 'Chiclayo', -6.7714, -79.8409, 210, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('2e14f614-b784-421f-8d34-9f9026973fde', 'Chiclayo-Piura', 'Chiclayo', -6.7714, -79.8409, 'Piura', -5.1945, -80.6328, 210, 3, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('aa8999d0-fc19-4a65-81ca-a9d2f98936e6', 'Piura-Tumbes', 'Piura', -5.1945, -80.6328, 'Tumbes', -3.5669, -80.4515, 280, 4, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('e209ab0a-40c8-4a60-8e77-2f2e7d36f773', 'Huancayo-Lima', 'Huancayo', -12.0651, -75.2049, 'Lima', -12.0464, -77.0428, 300, 6, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('f4d2b577-a6f3-4882-acea-585438fbcf40', 'Huancayo-Ayacucho', 'Huancayo', -12.0651, -75.2049, 'Ayacucho', -13.1588, -74.223, 240, 6, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('66d7784f-6f05-4195-b78d-a1f5f231d341', 'Ayacucho-Cusco', 'Ayacucho', -13.1588, -74.223, 'Cusco', -13.5319, -71.9675, 320, 7, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('66034bfc-a5c6-4d5c-9608-69382efb65f2', 'Puerto Maldonado-Cusco', 'Puerto Maldonado', -12.5933, -69.1891, 'Cusco', -13.5319, -71.9675, 480, 10, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('03a6eaa1-a052-4fe7-aace-ad9300ee41ec', 'Tarapoto-Moyobamba', 'Tarapoto', -6.4833, -76.3667, 'Moyobamba', -6.0342, -76.9717, 30, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('3d924dbd-aa8a-4a2b-b42b-6023f06bef10', 'Pucallpa-Tingo Maria', 'Pucallpa', -8.3791, -74.5539, 'Tingo Maria', -9.2953, -75.995, 250, 6, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('ac6254d9-fecc-49ed-b32b-1ce2046ded5b', 'Iquitos-Nauta', 'Iquitos', -3.7491, -73.2538, 'Nauta', -4.5086, -73.5786, 95, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:28.971', '2026-05-18 17:34:28.971');
INSERT INTO public."Route" VALUES ('66402b9a-24e3-466e-a5d3-076132c97383', 'Lima-Ica', 'Lima', -12.0464, -77.0428, 'Ica', -14.0678, -75.7286, 300, 4, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('2615548a-0f3b-472b-9481-823c41baa9f6', 'Lima-Pisco', 'Lima', -12.0464, -77.0428, 'Pisco', -13.7103, -76.2054, 235, 3, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('d1ad305d-66f8-4321-9b7a-418e3b40356c', 'Lima-Chincha', 'Lima', -12.0464, -77.0428, 'Chincha', -13.4099, -76.1326, 220, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('96651846-4283-4a83-b20a-57584c82fe4c', 'Lima-Huacho', 'Lima', -12.0464, -77.0428, 'Huacho', -11.1067, -77.605, 150, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('fc22a5c6-3ef7-4068-97ff-0881546e0957', 'Lima-Huaral', 'Lima', -12.0464, -77.0428, 'Huaral', -11.495, -77.2078, 80, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('b8200a2f-321f-4c6e-a006-f808ac9511b1', 'Ica-Nazca', 'Ica', -14.0678, -75.7286, 'Nazca', -14.8333, -74.9389, 140, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('dd9b9fcb-0e40-4e25-bb72-bb52ec3d372f', 'Ica-Pisco', 'Ica', -14.0678, -75.7286, 'Pisco', -13.7103, -76.2054, 75, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('5f6aa295-b50e-4b7d-85c1-bc5988792960', 'Arequipa-Camana', 'Arequipa', -16.409, -71.5375, 'Camana', -16.6228, -72.7111, 170, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('bce56db9-f9d5-4a68-81d9-e564834de93b', 'Arequipa-Moquegua', 'Arequipa', -16.409, -71.5375, 'Moquegua', -17.1931, -70.935, 230, 4, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('e4625de6-4069-4885-bf4c-fd0961cb2c62', 'Arequipa-Tacna', 'Arequipa', -16.409, -71.5375, 'Tacna', -18.0066, -70.2463, 380, 6, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('7adcc590-b335-4dee-a8ce-2584f30e772f', 'Cusco-Urubamba', 'Cusco', -13.5319, -71.9675, 'Urubamba', -13.3044, -72.1158, 75, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('a226ea6b-5aef-44af-a1f6-78e9ec6fe25d', 'Cusco-Ollantaytambo', 'Cusco', -13.5319, -71.9675, 'Ollantaytambo', -13.2586, -72.2647, 90, 2, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('a6c1ab53-7e2d-4882-826b-1dc7adecedfb', 'Cusco-Puno', 'Cusco', -13.5319, -71.9675, 'Puno', -15.8402, -70.0219, 390, 7, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('e6ed75d7-8165-488f-a4e3-92c53fa3069f', 'Trujillo-Chiclayo', 'Trujillo', -8.1091, -79.0215, 'Chiclayo', -6.7714, -79.8409, 210, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('4cc3e612-f0ad-488d-9506-125290b433ef', 'Chiclayo-Piura', 'Chiclayo', -6.7714, -79.8409, 'Piura', -5.1945, -80.6328, 210, 3, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('3f5f9577-5e89-4659-9d5e-ba5a930ce9c2', 'Piura-Tumbes', 'Piura', -5.1945, -80.6328, 'Tumbes', -3.5669, -80.4515, 280, 4, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('2a59239b-9a09-49ed-b8b9-1525ff85f44b', 'Huancayo-Lima', 'Huancayo', -12.0651, -75.2049, 'Lima', -12.0464, -77.0428, 300, 6, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('7cbd4c11-dab1-47b5-8687-93fb58978df0', 'Huancayo-Ayacucho', 'Huancayo', -12.0651, -75.2049, 'Ayacucho', -13.1588, -74.223, 240, 6, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('d6d1ff2a-6ec0-4091-87f3-ecd8b384a0d1', 'Ayacucho-Cusco', 'Ayacucho', -13.1588, -74.223, 'Cusco', -13.5319, -71.9675, 320, 7, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('87a1278e-6bcf-4e4a-9219-0607506adc7d', 'Puerto Maldonado-Cusco', 'Puerto Maldonado', -12.5933, -69.1891, 'Cusco', -13.5319, -71.9675, 480, 10, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('a9c839a3-fd7e-44be-b8a3-93abb9c15274', 'Tarapoto-Moyobamba', 'Tarapoto', -6.4833, -76.3667, 'Moyobamba', -6.0342, -76.9717, 30, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('09c9bf48-e242-41e5-9833-1f0eadaafe56', 'Pucallpa-Tingo Maria', 'Pucallpa', -8.3791, -74.5539, 'Tingo Maria', -9.2953, -75.995, 250, 6, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('73709456-46fb-4789-96bd-9dc519e97502', 'Iquitos-Nauta', 'Iquitos', -3.7491, -73.2538, 'Nauta', -4.5086, -73.5786, 95, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.26', '2026-05-18 17:34:50.26');
INSERT INTO public."Route" VALUES ('9f8bc90b-efec-420d-90db-337256cc9a04', 'Lima-Ica', 'Lima', -12.0464, -77.0428, 'Ica', -14.0678, -75.7286, 300, 4, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('3c765e30-9608-47e2-b7d3-d25f28837957', 'Lima-Pisco', 'Lima', -12.0464, -77.0428, 'Pisco', -13.7103, -76.2054, 235, 3, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('31b23c73-486b-4733-9199-7f3dd3717d1e', 'Lima-Chincha', 'Lima', -12.0464, -77.0428, 'Chincha', -13.4099, -76.1326, 220, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('b6d3b7c9-7c43-4bbe-a50c-bf9acab51a66', 'Lima-Huacho', 'Lima', -12.0464, -77.0428, 'Huacho', -11.1067, -77.605, 150, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('4100cb70-5ea1-46a2-8247-0944109f7cf3', 'Lima-Huaral', 'Lima', -12.0464, -77.0428, 'Huaral', -11.495, -77.2078, 80, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('499cf96f-0a34-42a9-b55e-c5cb70968546', 'Ica-Nazca', 'Ica', -14.0678, -75.7286, 'Nazca', -14.8333, -74.9389, 140, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('420dd643-69d7-4bc0-8b01-a006f1b4cfb0', 'Ica-Pisco', 'Ica', -14.0678, -75.7286, 'Pisco', -13.7103, -76.2054, 75, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('6e26789a-c131-4a3b-a90c-1a6298d341c7', 'Arequipa-Camana', 'Arequipa', -16.409, -71.5375, 'Camana', -16.6228, -72.7111, 170, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('58feeb01-c6a0-48ea-9e71-3228178e185f', 'Arequipa-Moquegua', 'Arequipa', -16.409, -71.5375, 'Moquegua', -17.1931, -70.935, 230, 4, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('3d3fd865-9a83-451d-807c-8d50b1276485', 'Arequipa-Tacna', 'Arequipa', -16.409, -71.5375, 'Tacna', -18.0066, -70.2463, 380, 6, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('44e9d6bd-acbb-4ec9-aada-f31e86f276bc', 'Cusco-Urubamba', 'Cusco', -13.5319, -71.9675, 'Urubamba', -13.3044, -72.1158, 75, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('e20c1ee2-2352-42c2-9dcf-e1b80152d1d2', 'Cusco-Ollantaytambo', 'Cusco', -13.5319, -71.9675, 'Ollantaytambo', -13.2586, -72.2647, 90, 2, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('d8fc8dd1-be6e-493b-ad9f-3c51a9cb03b9', 'Cusco-Puno', 'Cusco', -13.5319, -71.9675, 'Puno', -15.8402, -70.0219, 390, 7, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('72290c47-cabf-49e9-b3bd-1a12c018d475', 'Trujillo-Chiclayo', 'Trujillo', -8.1091, -79.0215, 'Chiclayo', -6.7714, -79.8409, 210, 3, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('8225897b-2efc-4cef-9e92-19d0d14b885c', 'Chiclayo-Piura', 'Chiclayo', -6.7714, -79.8409, 'Piura', -5.1945, -80.6328, 210, 3, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('2e7c2487-cd20-4acf-8291-5d2a69b47e58', 'Piura-Tumbes', 'Piura', -5.1945, -80.6328, 'Tumbes', -3.5669, -80.4515, 280, 4, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('254657da-efe7-4b48-93a0-7a949f6dae20', 'Huancayo-Lima', 'Huancayo', -12.0651, -75.2049, 'Lima', -12.0464, -77.0428, 300, 6, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('0fc43ac1-072a-4cb7-b499-72bfe0ffa598', 'Huancayo-Ayacucho', 'Huancayo', -12.0651, -75.2049, 'Ayacucho', -13.1588, -74.223, 240, 6, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('1aaab777-a8ec-43c7-bea4-686328828fe0', 'Ayacucho-Cusco', 'Ayacucho', -13.1588, -74.223, 'Cusco', -13.5319, -71.9675, 320, 7, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('e7ec2603-22b1-4bfc-8cda-b18222257edd', 'Puerto Maldonado-Cusco', 'Puerto Maldonado', -12.5933, -69.1891, 'Cusco', -13.5319, -71.9675, 480, 10, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('b7914905-e091-41c4-b5d5-4f958562be5e', 'Tarapoto-Moyobamba', 'Tarapoto', -6.4833, -76.3667, 'Moyobamba', -6.0342, -76.9717, 30, 1, 'QUICK', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('c34412cd-d97f-4da5-a49c-e0dd1253adff', 'Pucallpa-Tingo Maria', 'Pucallpa', -8.3791, -74.5539, 'Tingo Maria', -9.2953, -75.995, 250, 6, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('985435f7-7029-431e-a311-540b5f03dbbd', 'Iquitos-Nauta', 'Iquitos', -3.7491, -73.2538, 'Nauta', -4.5086, -73.5786, 95, 2, 'RESERVED', false, 4, true, '2026-05-18 17:34:50.954', '2026-05-18 17:34:50.954');
INSERT INTO public."Route" VALUES ('d1a6f5a8-bdfb-4ed0-9e0f-3397703f5fcc', 'Lima-Ica', 'Lima', -12.0464, -77.0428, 'Ica', -14.0678, -75.7286, 300, 4, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('0d73c664-cfcb-472b-96fc-9a0db6246adb', 'Lima-Pisco', 'Lima', -12.0464, -77.0428, 'Pisco', -13.7103, -76.2054, 235, 3, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('557de971-2779-4967-ac73-ade014233e35', 'Lima-Chincha', 'Lima', -12.0464, -77.0428, 'Chincha', -13.4099, -76.1326, 220, 3, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('0c7f91ff-0d42-4cf0-b22f-2046aae08b81', 'Lima-Huacho', 'Lima', -12.0464, -77.0428, 'Huacho', -11.1067, -77.605, 150, 2, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('490190e8-3f77-4e16-b175-8ca31433aeed', 'Lima-Huaral', 'Lima', -12.0464, -77.0428, 'Huaral', -11.495, -77.2078, 80, 1, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('2591e163-350a-4829-b1b9-cf832451ed17', 'Ica-Nazca', 'Ica', -14.0678, -75.7286, 'Nazca', -14.8333, -74.9389, 140, 2, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('029adea6-d0ee-49b6-bf39-45037b89b106', 'Ica-Pisco', 'Ica', -14.0678, -75.7286, 'Pisco', -13.7103, -76.2054, 75, 1, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('d14f2f75-751e-436a-ae30-2d66161a1197', 'Arequipa-Camana', 'Arequipa', -16.409, -71.5375, 'Camana', -16.6228, -72.7111, 170, 3, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('88e1d90c-b38a-48e5-9ff8-d980a4ce4bfb', 'Arequipa-Moquegua', 'Arequipa', -16.409, -71.5375, 'Moquegua', -17.1931, -70.935, 230, 4, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('80fbe875-05f0-4b99-8eed-fd4e01c3748d', 'Arequipa-Tacna', 'Arequipa', -16.409, -71.5375, 'Tacna', -18.0066, -70.2463, 380, 6, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('56b96015-54a3-4052-b7a4-d85f28cd75d1', 'Cusco-Urubamba', 'Cusco', -13.5319, -71.9675, 'Urubamba', -13.3044, -72.1158, 75, 2, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('d32a66e8-2c59-4d65-b878-d7f5a4e5ad8a', 'Cusco-Ollantaytambo', 'Cusco', -13.5319, -71.9675, 'Ollantaytambo', -13.2586, -72.2647, 90, 2, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('9479cee1-6d15-4c57-88cf-2bb13474848c', 'Cusco-Puno', 'Cusco', -13.5319, -71.9675, 'Puno', -15.8402, -70.0219, 390, 7, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('d525dc90-512b-4842-ad9d-90185c7a0538', 'Trujillo-Chiclayo', 'Trujillo', -8.1091, -79.0215, 'Chiclayo', -6.7714, -79.8409, 210, 3, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('95cee4a6-3251-48f9-a9b3-4bfdd139b548', 'Chiclayo-Piura', 'Chiclayo', -6.7714, -79.8409, 'Piura', -5.1945, -80.6328, 210, 3, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('4e6cfbf2-671b-463b-ad3c-dc7d80c36d49', 'Piura-Tumbes', 'Piura', -5.1945, -80.6328, 'Tumbes', -3.5669, -80.4515, 280, 4, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('6a0397b3-9521-4c82-8c47-315e42b8199b', 'Huancayo-Lima', 'Huancayo', -12.0651, -75.2049, 'Lima', -12.0464, -77.0428, 300, 6, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('cfc372f8-1d20-4479-a602-551d05a36fc9', 'Huancayo-Ayacucho', 'Huancayo', -12.0651, -75.2049, 'Ayacucho', -13.1588, -74.223, 240, 6, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('411a2c1a-6137-43c7-bf84-cff6fc7281b3', 'Ayacucho-Cusco', 'Ayacucho', -13.1588, -74.223, 'Cusco', -13.5319, -71.9675, 320, 7, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('10c644b8-a650-48ce-a138-48e37fe7e6d4', 'Puerto Maldonado-Cusco', 'Puerto Maldonado', -12.5933, -69.1891, 'Cusco', -13.5319, -71.9675, 480, 10, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('10f97965-a49f-49fa-9467-f27a9f9bd9de', 'Tarapoto-Moyobamba', 'Tarapoto', -6.4833, -76.3667, 'Moyobamba', -6.0342, -76.9717, 30, 1, 'QUICK', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('848b3116-7f8f-4b62-805c-a8e74529601f', 'Pucallpa-Tingo Maria', 'Pucallpa', -8.3791, -74.5539, 'Tingo Maria', -9.2953, -75.995, 250, 6, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');
INSERT INTO public."Route" VALUES ('1bad2399-d668-436f-8176-4d091bb074ed', 'Iquitos-Nauta', 'Iquitos', -3.7491, -73.2538, 'Nauta', -4.5086, -73.5786, 95, 2, 'RESERVED', false, 4, true, '2026-05-18 17:50:26.839', '2026-05-18 17:50:26.839');


--
-- PostgreSQL database dump complete
--

\unrestrict U2OA1O7hz2HZnkIkcN0WCMcE2gQwYCmyyahFtipaYhAuYytZama3d9sLZMUHKqN

