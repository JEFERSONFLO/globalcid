--
-- PostgreSQL database dump
--

\restrict 2wjJudf8ilBMoYTei3IqDSLe89Z5KnLHuSU54lSyviBo663sdHg71jskCdTiyac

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
-- Data for Name: BusPanelPlan; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."BusPanelPlan" VALUES ('c760a4f8-4a90-44c1-ba05-5345c3c90188', 'Subscripciones de empresa', 0, true, 40, true, 'suscripción de empresas al sistema', true, 0, 0, 'EMPRESA', 'SUBSCRIPTION', 'Active', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-05-11 19:01:37.109', '2026-05-11 19:01:37.109');
INSERT INTO public."BusPanelPlan" VALUES ('34a6cca6-f9bb-4161-b70b-0a37ea6d630a', 'Suscripción independiente', 0, true, 30, true, 'subscripcion de independiente', true, 0, 0, 'INDEPENDIENTE', 'SUBSCRIPTION', 'Active', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-05-11 19:02:02.183', '2026-05-11 19:02:12.505');
INSERT INTO public."BusPanelPlan" VALUES ('d0d46b19-366d-4fdf-9694-adf80f8b4cd6', '240', 0, true, 0, false, '240240240240240240', false, 0, 15, 'EMPRESA', 'COMMISSION', 'Active', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-05-11 19:28:39.995', '2026-05-11 19:28:39.995');


--
-- PostgreSQL database dump complete
--

\unrestrict 2wjJudf8ilBMoYTei3IqDSLe89Z5KnLHuSU54lSyviBo663sdHg71jskCdTiyac

