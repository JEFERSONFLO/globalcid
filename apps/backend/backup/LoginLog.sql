--
-- PostgreSQL database dump
--

\restrict 7QXANsp86xmdGgkE2oz49OW3jqHhf00UUQjxTPWZ3Otn8zWg2VFzu3uBcB3Z3Xb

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
-- Data for Name: LoginLog; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."LoginLog" VALUES ('42ad00a4-f830-49db-b511-ec9287851ea1', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-05-11 16:40:04.847', '2803:a3e0:10c8:8e10:39b7:fc17:48df:e70c', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('99e7a376-0c1b-44a9-b4d9-779e76081dda', NULL, '2026-05-11 22:42:47.069', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('59d0fe75-9065-4edd-b7e3-4b43772ef85e', NULL, '2026-05-18 17:28:53.371', '127.0.0.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('832a04fe-3e5a-4aa1-a861-d734727517f0', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-13 01:08:49.117', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('6742bc7c-142c-419f-83d5-a03902bbb0f7', NULL, '2026-06-14 01:36:29.491', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('e565ab03-6d78-4e1d-99dc-c0b4a7868c94', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-16 22:31:03.906', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('52f28f69-f9da-4027-b2b0-a3e8bd27c4be', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-16 22:48:04.938', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('1d89c177-c2c0-4697-9361-250441aa19a8', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-16 22:50:25.851', '2803:a3e0:10c5:3de0:2552:ab3b:ec42:de98', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('467dc56c-4f6f-4f25-bfad-d419c0ac10f2', NULL, '2026-06-17 20:32:22.751', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('f18ac40e-e863-4b2c-8739-bde1c30b373b', NULL, '2026-06-24 15:13:07.072', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('6194ac14-55fe-47e2-b8c1-b4dcd7930cac', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-25 18:05:49.485', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('71fcca7d-df1d-46f5-ac38-39013a26ea9a', NULL, '2026-06-25 21:15:34.48', '2803:a3e0:10cf:8480:bce9:e91d:e149:1644', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('3fdc948f-e3f5-4cee-b1b0-76d27afc582a', '7a004445-a724-4308-b483-8203b5817db3', '2026-06-30 16:39:29.862', '2803:a3e0:10cf:8480:c9de:f0ee:bb98:b12c', 'okhttp/4.12.0', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('9bb545da-60ec-412b-af87-ccf23c2f0371', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 16:41:30.777', '2803:a3e0:10cf:8480:c9de:f0ee:bb98:b12c', 'okhttp/4.12.0', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('3880cf94-e4c7-480e-8932-606a9692613a', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 17:01:53.969', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('b720dc15-5cc7-4524-82d0-bffdee7fbfc6', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 17:06:59.629', '2803:a3e0:10cf:8480:c9de:f0ee:bb98:b12c', 'okhttp/4.12.0', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('7a90f7c5-8d06-467b-b409-068b7de9da4e', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 19:58:20.742', '2803:a3e0:10cf:8480:f81f:ab63:6110:aed4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('035b3011-4811-4a2f-ad35-d8a2bdd9e0bc', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 20:11:56.141', '2803:a3e0:10cf:8480:f81f:ab63:6110:aed4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('e0767f99-40b3-4800-a714-3b1360eaecae', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 20:18:54.558', '2803:a3e0:10cf:8480:f81f:ab63:6110:aed4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('5b9a7338-6ce5-4aba-bbfd-bbae7dd1eac1', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 21:03:08.122', '2803:a3e0:10cf:8480:88e5:8132:ab07:faa', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('d2136231-fdfb-485f-bd54-6eae2fa6c46f', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-06-30 21:54:43.895', '2803:a3e0:10cf:8480:88e5:8132:ab07:faa', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/149.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('3e16a981-dd54-4c6e-8fe3-8dde9ef96b9c', NULL, '2026-07-05 04:49:35.407', '2803:a3e0:10cf:8480:5d38:c270:d4:8bf4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', false, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('164c6cba-5868-485b-bda8-4c4c81f6f28c', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-07 22:52:06.692', '2803:a3e0:10cf:8480:597a:4067:e54c:1d07', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('4c961d44-4c80-4234-a5fa-97b61c90d01f', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-08 20:34:57.203', '2803:a3e0:10cf:8480:552:39db:b459:9c0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('2f5e9de9-3a9d-4dd7-905c-5f1ca487b481', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-08 20:36:51.193', '2803:a3e0:10cf:8480:552:39db:b459:9c0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('a9293977-e270-4f1c-9b3d-4bcbc80209a9', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-08 20:37:31.587', '2803:a3e0:10cf:8480:552:39db:b459:9c0', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('050f8210-2645-4af0-a60b-fb33f1142daa', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-08 22:21:04.431', '2803:a3e0:10cf:8480:204c:c217:2399:cfc4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('8f16c724-0581-4e89-bd5b-916738bdf709', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-08 22:21:35.586', '2803:a3e0:10cf:8480:204c:c217:2399:cfc4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);
INSERT INTO public."LoginLog" VALUES ('4f8d134c-9117-41a5-842b-6d618c7525fa', '682b52da-7cd8-4788-b717-80ffbf349847', '2026-07-08 22:21:57.301', '2803:a3e0:10cf:8480:204c:c217:2399:cfc4', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/150.0.0.0 Safari/537.36', true, NULL, NULL, NULL, NULL, NULL);


--
-- PostgreSQL database dump complete
--

\unrestrict 7QXANsp86xmdGgkE2oz49OW3jqHhf00UUQjxTPWZ3Otn8zWg2VFzu3uBcB3Z3Xb

