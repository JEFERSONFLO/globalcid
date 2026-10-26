--
-- PostgreSQL database dump
--

\restrict nuiIx1FhrzCIwPb7Ckao8OS0GYCIpdiEeg1m83NaWzSrqputfrGxX85ufQsMLNs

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
-- Data for Name: Permission; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Permission" VALUES ('267c744c-5c44-4b6f-a0fa-9325578b85f0', 'view_dashboard', 'view_dashboard', NULL);
INSERT INTO public."Permission" VALUES ('e8b709e3-7439-4346-9728-bc5959532ca7', 'view_reports', 'view_reports', NULL);
INSERT INTO public."Permission" VALUES ('dceeed6d-eff1-461f-8fa0-4d8782f16a1d', 'view_users', 'view_users', NULL);
INSERT INTO public."Permission" VALUES ('209db286-3152-41eb-881b-12b1a6a43aa0', 'view_admin', 'view_admin', NULL);
INSERT INTO public."Permission" VALUES ('489887fb-d76f-4f49-808d-a6a0c35a2609', 'add_admin', 'add_admin', NULL);
INSERT INTO public."Permission" VALUES ('bfca92c6-fce1-45d4-b2a0-4fc1ed9a5ff0', 'view_drivers', 'view_drivers', NULL);
INSERT INTO public."Permission" VALUES ('08a9eab6-f704-4181-82a6-a9a003794e0e', 'view_reservations', 'view_reservations', NULL);
INSERT INTO public."Permission" VALUES ('3b70eb20-75d1-4608-813b-16d1c11aa452', 'view_ratings', 'view_ratings', NULL);
INSERT INTO public."Permission" VALUES ('8400edb6-7779-449a-a2db-bba2ffff14f3', 'view_notifications', 'view_notifications', NULL);


--
-- PostgreSQL database dump complete
--

\unrestrict nuiIx1FhrzCIwPb7Ckao8OS0GYCIpdiEeg1m83NaWzSrqputfrGxX85ufQsMLNs

