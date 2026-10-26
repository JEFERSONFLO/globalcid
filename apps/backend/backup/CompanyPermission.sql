--
-- PostgreSQL database dump
--

\restrict 3ZSdOnaKh8XON0MHlY6an57fbePtNkqOp3G5zS7hjoA6DKC8RA6b4YhiNXKkLyA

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
-- Data for Name: CompanyPermission; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."CompanyPermission" VALUES ('f5111420-73e2-4700-b171-36fb5b2bdef9', 'view_users_drivers', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', NULL, 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('1e2b08da-8764-48a5-82cb-8b56f0ca3ee6', 'sell_tickets', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', NULL, 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('d52ac2f8-7d90-47fd-9e75-9ac77f7dfa94', 'view_ratings', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', NULL, 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('edfa3246-7ddf-44c0-b1d5-e85d0d94dbce', 'view_notifications', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', NULL, 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('e1860e46-2118-4198-af61-4027fae43fda', 'driver.chofer.update', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', NULL, 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('0db9c148-dbda-4bdd-bb0b-aac2ead305b5', 'driver.chofer.create', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Crear Conductor', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('12adfdc5-7dc2-4c79-adf1-cffc55353b39', 'manage_mercadopago', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Mercado Pago', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('1daf6348-7fc9-4b08-973c-ecbe856cfc7e', 'create_box', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Crear Caja', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('2aced65d-4c7a-4547-986f-d0c3f35e9b1d', 'update.admin.users', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Actualizar usuarios administradores', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('3bf2e0c4-c622-427a-a79f-1636b5437069', 'view_users_admin', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver usuarios administradores', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('44c3b75a-2821-4555-9687-96268fac55db', 'view_reservations', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver reservaciones', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('50bbf069-f573-4897-8d75-6ac974c5d160', 'create_users_admin', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Crear usuarios administradores', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('5490c9ed-92a6-4f80-88de-2ad6ce9ca201', 'view_dashboard', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver dashboard', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('58ec949f-68ee-437a-a021-5a18294450ae', 'view_reports', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver reportes', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('635a7a80-4418-48e1-a275-94cf1995b911', 'view_layouts', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver layouts', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('66177c16-2f32-40a4-8b9d-fbfd351c58c7', 'view_ticket_dashboard', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver tikets dashboard', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('6ebfad5f-7a9c-4800-a115-df3889e12c04', 'view_company', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver empresa', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('6f71f831-44dd-404c-9961-a6fbf0ad5319', 'driver.chofer.changeStatus', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Habilitar/Deshabilitar conductor', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('7bfa950a-e29c-47df-87d4-d03af1011b7e', 'view_ticket_reports', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver ticket de  reportes', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('7d868a07-5220-4f4b-b97a-dbe56a54bcb8', 'manage_bus_availability', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Administrar buses disponibles', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('98e43649-2286-4e1d-920b-c781fb73e03c', 'view_profile', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver Perfil', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('9fe83c87-4446-4857-9cd5-a2eae80f0f8c', 'view_terminals', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver terminales', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('a212b7dd-d40c-43a4-b982-857f835ef8f7', 'view_ticket_clients', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver ticket de clientes', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('ad6b6c22-b182-48ea-8b1f-13f967785cb9', 'view_cashbox', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver cajas', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('b1a7797d-c9af-43bd-8dbe-d678dc6fccaf', 'admin.changeStatus', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Habilitar/Deshabilitar adminitradores', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('bb47d876-fa45-4695-9d6c-bbc40cf68f5b', 'view_users_cashiers', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver usuarios cajeros', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('bda4dfe0-3355-48c6-bc61-c614172adad5', 'view_buses', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver buses', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('c14d404b-f4dd-4a32-9def-cff3234feef9', 'driver.chofer.view', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Ver conductores', 'NONE', NULL);
INSERT INTO public."CompanyPermission" VALUES ('cc7e1f5a-af84-459f-9122-27c20b674d40', 'manage_nubefact', NULL, '2026-07-06 23:43:18.459', '2026-07-06 23:43:18.459', 'Administrar Nubefact', 'NONE', NULL);


--
-- PostgreSQL database dump complete
--

\unrestrict 3ZSdOnaKh8XON0MHlY6an57fbePtNkqOp3G5zS7hjoA6DKC8RA6b4YhiNXKkLyA

