--
-- PostgreSQL database dump
--

\restrict AGzSF8tfZaJwx8kUMDz1s50JqZggNSe6ZM0qsNfBGY46HYAhBrxQAGURUvYQV0j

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
-- Data for Name: CompanyUser; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."CompanyUser" VALUES ('c18626a7-08ff-47c6-8e6b-739e28f3e344', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', 'Juana', 'Pérez', '78495621', 'Av. siempre viva', 'admin@gmail.coma', '$2b$10$F9GF7SuxoKaAx5xcgllWt.yrME5Gwc44Y0kv2QyJyK1BOSeAz6XZC', '985632145', 'https://globalcid.vynacode.com/uploads/local/Files/default/default.png', 'b730fc9b-e288-4cd4-a058-65038cc9888e', true, '2026-06-19 23:17:52.507', '2026-06-28 20:44:30.464');
INSERT INTO public."CompanyUser" VALUES ('f2847bca-00cf-4ba5-9fa3-184ee2cb37aa', '98c648af-215a-4d6f-a267-e666df0ab274', 'gerente', NULL, NULL, NULL, 'test_user_3949862449798627086@testuser.com', '$2b$10$GnlBrC1f9kQqQRQUfJP2yuv0mbWxE48FXWat4bEgnrvCRHS2CTQVK', NULL, 'https://globalcid.vynacode.com/uploads/local/Files/default/default.png', 'b730fc9b-e288-4cd4-a058-65038cc9888e', true, '2026-05-11 19:26:20.383', '2026-06-14 03:11:01.978');
INSERT INTO public."CompanyUser" VALUES ('8141a265-a5d8-4081-9778-7d52527683a0', '21bd4c47-ef93-4118-a6ca-46cbcfa7c035', 'administrador', NULL, NULL, NULL, 'test_user_6964124781888157404@testuser.com', '$2b$10$S.l1jWnkPG23XICVb.g8teaeBoCdFXE80jk9QJlzCRkQ8ADYk4ilm', NULL, 'https://globalcid.vynacode.com/uploads/local/Files/default/default.png', 'b730fc9b-e288-4cd4-a058-65038cc9888e', true, '2026-05-11 19:30:42.721', '2026-07-05 16:41:06.633');


--
-- PostgreSQL database dump complete
--

\unrestrict AGzSF8tfZaJwx8kUMDz1s50JqZggNSe6ZM0qsNfBGY46HYAhBrxQAGURUvYQV0j

