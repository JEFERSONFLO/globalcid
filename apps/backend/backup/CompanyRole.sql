--
-- PostgreSQL database dump
--

\restrict Is7zN4Lqi8JlEVjnhYr7HVC4C2MgAY1zL7F0FsAUIPZm7xesgBxyJ3tMRimvg4L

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
-- Data for Name: CompanyRole; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."CompanyRole" VALUES ('b730fc9b-e288-4cd4-a058-65038cc9888e', 'ADMIN', NULL, '2026-05-11 19:18:52.342', '1970-01-01 05:00:00', true, 'Acceso completo al sistema. Puede administrar usuarios, roles, permisos, configuraciones y todas las funcionalidades disponibles.', true);
INSERT INTO public."CompanyRole" VALUES ('0d4a9f77-f8ac-4a95-913a-4fe659cca974', 'Crear Nuevo Rol', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', '2026-07-07 16:45:34.13', '2026-07-07 19:24:51.29', false, 'Crear Nuevo Rol

Crear Nuevo Rol

', true);
INSERT INTO public."CompanyRole" VALUES ('b913e08d-5bb4-4229-9b37-7eb1796b0fd5', 'Test', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', '2026-07-06 22:57:24.137', '2026-07-07 19:24:53.41', false, 'TestTestTestTestTestTestTestTest', true);
INSERT INTO public."CompanyRole" VALUES ('95eae09f-aa44-4126-9236-9239f8c553ae', 'Cajero', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', '2026-07-06 22:47:51.502', '2026-07-07 19:24:54.032', false, 'Rol de acceso para las cajas asignadas al usuario correspondiente
', true);
INSERT INTO public."CompanyRole" VALUES ('e3b1ebbb-3ef8-442b-950b-437c5329641e', 'Colaborador', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', '2026-07-06 22:46:32.164', '2026-07-07 19:24:54.81', false, 'este rol es de prueba y solo sirve de test
', true);
INSERT INTO public."CompanyRole" VALUES ('a4c0b69a-7fe7-4ce8-bbe3-1c05791c5d85', 'Administrador', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', '2026-07-06 22:17:29.895', '2026-07-07 19:24:55.222', false, 'Rol con acceso completo al sistema', true);


--
-- PostgreSQL database dump complete
--

\unrestrict Is7zN4Lqi8JlEVjnhYr7HVC4C2MgAY1zL7F0FsAUIPZm7xesgBxyJ3tMRimvg4L

