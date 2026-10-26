--
-- PostgreSQL database dump
--

\restrict uv476aOI5qoVP8xOxjGWVvSpg5NKI7T5wki6sbLG4luC27uSJp79iHRFGcjJfnM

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
-- Data for Name: Encomienda; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Encomienda" VALUES ('ff0bcfd5-4969-4bf0-8028-1579c2b8e40f', 'd6c2f1aa-ca4c-4a00-b356-e82a24ae039b', '2026-06-09 19:08:19.351', 'ropa limpia', 0.5, 0.5, '', 'av quiñones', '77784963', 'juancito perez', '968532145', 'secreto', 30.00, 2, 0.5);
INSERT INTO public."Encomienda" VALUES ('ae4836d1-81fa-49fb-9b61-fa72518c0892', '5ad30c3b-1f94-4d70-9f33-a711be4301ec', '2026-06-09 19:18:36.012', 'ropa', 1, 1, '', 'AV siempre viva', '78453963', 'juancho perez', '968657412', 'seguro 23', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('f10487b4-9480-4b67-acb8-3015945fd62a', 'aab329c2-9571-4cd1-bdbb-03b6faadd847', '2026-06-09 19:29:46.07', 'ropa', 1, 1, '', 'av siempre viva', '78954325', 'Juancho Perez', '968657412', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('26c00d77-cda6-4d8a-9e4f-b0d3464bd491', 'c7ed5505-22fe-42c8-a096-be329165e6cd', '2026-06-09 19:31:04.16', 'ropa', 1, 1, '', 'AV siempre viva', '97713976', 'Juancho Perez', '986231574', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('453ed6c8-d7ce-42e5-88fc-96f57d896a2e', '93fdcc6d-3e20-4f3d-8570-43fb41c98492', '2026-06-09 19:34:03.568', 'ropa', 1, 1, '', 'Av. siempre viva', '78921975', 'Juancho Perez', '975613751', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('0080a617-c215-4b98-92d8-fd47521d771e', 'a6b747b4-8031-4592-86e9-2e00cc0e0938', '2026-06-09 20:23:08.743', 'ropa', 1, 2, '', 'Av siempre viva ', '74465865', 'Juancho Perez', '968547152', 'segura', 30.00, 1, 1);
INSERT INTO public."Encomienda" VALUES ('2d097fc2-4fbf-4e94-b99c-949c02ae96d0', '3824171f-879b-4e31-8928-7fb805484f0a', '2026-06-09 20:31:06.269', 'ropa', 1, 1, '', 'av siempre viva', '78954325', 'Juancho Perez', '968657412', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('ec4e0439-04fc-41c0-9106-8ed4b89f369e', '6f8cf7e2-bc6a-431a-9c45-96c9704fc1c4', '2026-06-09 20:37:31.8', 'ropa ', 1, 2, '', 'Av siempre viva', '78514215', 'Juancho Perez', '968754125', 'segura ', 30.00, 1, 1);
INSERT INTO public."Encomienda" VALUES ('7f020bd1-d100-44e2-85b5-1af3c401cfe5', '531804ff-dcf3-4e98-bd15-29639f0ebcf9', '2026-06-09 20:40:34.635', 'ropa', 1, 1, '', 'Av', '78495621', 'Juan Perez', '968751423', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('6620227f-8a9c-4563-b15f-0de19e613548', 'b27e6323-5e4f-48ee-a9b1-92c143a88392', '2026-06-09 21:11:53.462', 'caja', 1, 1, '', 'Av siempre viva', '78945654', 'Juan', '789456123', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('4f5c9398-ed92-407e-8b01-81e99e4916ad', '3133f2a1-0e72-48fd-8dde-2c139711a8fe', '2026-06-09 21:26:35.235', 'caja', 1, 1, '', 'Av', '74451963', 'juan', '968153263', 'calve', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('7bd2743c-7b1f-471e-99f4-3c87aa809676', '3bddfe9c-f091-440e-a922-9009c419aeba', '2026-06-10 15:46:00.508', 'ropa', 1, 1, '', 'Av siempre viva', '78495123', 'Juancho Perez', '968751423', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('0729c49b-3a37-4a31-b363-065ed0072104', 'a7b255f3-9739-45bb-9faa-3eed9af2566a', '2026-06-10 15:52:13.129', 'ropa', 1, 1, '', 'Av siempre viva', '78941523', 'Juancho ', '985632145', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('1f865b9f-faac-4be2-af99-b1c79fc87129', 'd8c0cb74-74ee-4add-9061-6848449c1fc8', '2026-06-10 15:54:55.8', 'ropa', 1, 1, '', 'Av siempre viva', '78954621', 'Juancho', '985632145', 'Segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('389401b4-486e-4c1c-80f6-f5f447bc4f36', 'ec99f97d-8705-4fe5-83ea-797d3a5a44a1', '2026-06-10 15:56:12.32', 'ropa', 1, 1, '', 'Av siempre viva', '78561214', 'Juancho perez', '985632145', 'segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('34f90f3c-e80f-4868-9292-eae3ff2165f3', '6594ce11-c4ed-40dc-8690-e9b1bcf2911d', '2026-06-10 16:01:05.067', 'ropa', 1, 1, '', 'Av', '78495621', 'Juancho Perez', '985632147', 'SEGURA', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('8d4a9d22-5997-48d3-9206-2f9af31089f0', '475824ae-8cd8-4911-aa36-bbc401c13295', '2026-06-10 16:07:56.05', 'ropa', 1, 1, '', 'Av siempre viva', '78954621', 'Juancho Perez', '968574215', 'Segura', 30.00, 2, 1);
INSERT INTO public."Encomienda" VALUES ('56becd04-ab8a-4682-bd30-fb3580038071', 'd07108bf-7ae3-4618-9509-5763139c6dda', '2026-06-10 17:09:02.975', 'ropa', 1, 1, '', 'Av siempre viva', '78954632', 'Juancho Perez', '968521347', 'Segura', 30.00, 2, 1);


--
-- PostgreSQL database dump complete
--

\unrestrict uv476aOI5qoVP8xOxjGWVvSpg5NKI7T5wki6sbLG4luC27uSJp79iHRFGcjJfnM

