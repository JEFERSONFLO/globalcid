--
-- PostgreSQL database dump
--

\restrict 930YQNtvIsEsTZkgcKTZhrGZDlWzVFqPTwMSyxM9xgG6JhfBnkfR1Slsgi66Qcl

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
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public._prisma_migrations VALUES ('c9682ab0-802d-4287-835c-d4c12c140d26', '5f275736e3ba0f556c24968eabd7f5fe496e0a5cc9ba3fa69fb1d4b329281f47', '2026-05-11 16:32:31.853881+00', '20260220173834_label_to_svgseat', NULL, NULL, '2026-05-11 16:32:31.852649+00', 1);
INSERT INTO public._prisma_migrations VALUES ('194e55cb-8837-4322-b67b-88c31b264629', '8c2df1cc85166ed1a124dcf207cb73506c3b44d56871174235f5403dac4d7245', '2026-05-11 16:32:31.655585+00', '20251231144429_init', NULL, NULL, '2026-05-11 16:32:31.054796+00', 1);
INSERT INTO public._prisma_migrations VALUES ('11f970cb-e67e-4b12-bde9-c9092c486a7f', '9d3b4c5947d1fcb5172613db8f3c181d60484044e9471d55f4691ad2a2f29a81', '2026-05-11 16:32:31.736439+00', '20260106124252_create_user_assignments', NULL, NULL, '2026-05-11 16:32:31.731642+00', 1);
INSERT INTO public._prisma_migrations VALUES ('25dd066d-5681-41f9-8a61-b03986d0f93f', '3de603c6e22f622ef35478a84c0ec032c8afc7981a7eb3238dbcb7a3cea6bad3', '2026-05-11 16:32:31.670735+00', '20260101151104_add_company_permissions_and_rbac', NULL, NULL, '2026-05-11 16:32:31.656127+00', 1);
INSERT INTO public._prisma_migrations VALUES ('c7d6aded-57e3-4f80-b0c5-272d7f3ba9d0', '579966e5448db3e32f0229b54775b1d6583231d8624f07c45c51ea9556c326e4', '2026-05-11 16:32:31.680667+00', '20260101153003_add_company_permissions_and_rbac_optional_company_permission', NULL, NULL, '2026-05-11 16:32:31.671334+00', 1);
INSERT INTO public._prisma_migrations VALUES ('cdad034d-4cc2-4556-8e76-69ee33ec8a4e', 'a2faa4d5d197fc820cbd9d30138ab3d10a4cb93f3b147e7f322574e5ec4b7d83', '2026-05-11 16:32:31.801374+00', '20260127161725_update_enum_driver_profile_step', NULL, NULL, '2026-05-11 16:32:31.787702+00', 1);
INSERT INTO public._prisma_migrations VALUES ('dde36f11-a82f-4926-afbe-7695fad14ab7', 'cbd1f8b5934ac85ead9b81fdb87a1900f852762f7f55d34af7da396b3aa0cd1f', '2026-05-11 16:32:31.696686+00', '20260104121406_add_clients_and_cash_register_relations', NULL, NULL, '2026-05-11 16:32:31.681282+00', 1);
INSERT INTO public._prisma_migrations VALUES ('597c1bdb-2b38-4a06-a4c2-2389507aeb2e', '4ee54d8bdebc2a491f739e628f0162632f3591b20eaed2ffe2bf99ef1720d112', '2026-05-11 16:32:31.739727+00', '20260111133141_add_email_to_client_unique', NULL, NULL, '2026-05-11 16:32:31.736879+00', 1);
INSERT INTO public._prisma_migrations VALUES ('73188b1a-e74b-4adf-9c75-ee68864cd1b4', '0f906fb6ce6e9662e98ef07e35435e4f13bcd7bc66078dcf7d5b72825e10f5cd', '2026-05-11 16:32:31.702724+00', '20260104154540_add_type_document_client_enum', NULL, NULL, '2026-05-11 16:32:31.697191+00', 1);
INSERT INTO public._prisma_migrations VALUES ('fbed0705-8d8f-4ecf-b66d-a01566ede800', '35f0af59c35b267765836835ab0502117b2e72390bd525ac495572635b2a3aaa', '2026-05-11 16:32:31.704753+00', '20260104161930_add_status_to_client', NULL, NULL, '2026-05-11 16:32:31.703198+00', 1);
INSERT INTO public._prisma_migrations VALUES ('6ebf5563-9d49-4515-9727-1fbabf39b6d1', '1bd1db21f68ebba54d0915113bdf412e75f806094dc019976ce5ca388d8accb2', '2026-05-11 16:32:31.706377+00', '20260104170057_add_name_to_cashregister', NULL, NULL, '2026-05-11 16:32:31.705158+00', 1);
INSERT INTO public._prisma_migrations VALUES ('bec8eb84-3fc0-4078-800f-126762e65910', 'aeaba07ac07e76c1e03ab4cf78f4f984e617b4661ac0104bb55e6cfacd4495b6', '2026-05-11 16:32:31.742365+00', '20260113175023_update_key_to_company_permission_unique', NULL, NULL, '2026-05-11 16:32:31.740159+00', 1);
INSERT INTO public._prisma_migrations VALUES ('7a90810c-8e71-4ae1-804c-8a56470e5550', '73cd2e944fbea2c5ba5815bf36b72fdcb2813cc5a42e35531ff979cf6dd40c0a', '2026-05-11 16:32:31.708275+00', '20260104170132_add_name_to_cashregister_no_optional', NULL, NULL, '2026-05-11 16:32:31.706781+00', 1);
INSERT INTO public._prisma_migrations VALUES ('aa9bca11-6bf0-4954-bdb5-a866690ea288', '1bebc64fcdaa830e5f7c38e3f21319d6f30e7aa24a08ca9f80936217fe97e499', '2026-05-11 16:32:31.709953+00', '20260104211052_add_address_to_client', NULL, NULL, '2026-05-11 16:32:31.70867+00', 1);
INSERT INTO public._prisma_migrations VALUES ('52f4d3bd-2930-405d-8acf-d9faf7ad0587', 'ebea11fb364feb4286518a79442511b17f4b1cd70c6f7916ab098cce3082956f', '2026-05-11 16:32:31.840362+00', '20260210161649_update_optional_preference_id_to_payment', NULL, NULL, '2026-05-11 16:32:31.838952+00', 1);
INSERT INTO public._prisma_migrations VALUES ('27ba48e5-35d8-41ad-8ff3-0b7a1bcb961a', '5dad4b6d3b7da43421641858f6e9057f00b7887e2d2c74c76dc323d53dcc529e', '2026-05-11 16:32:31.714519+00', '20260105221115_add_terminal_and_cash_register_to_company_user', NULL, NULL, '2026-05-11 16:32:31.710476+00', 1);
INSERT INTO public._prisma_migrations VALUES ('4093619c-7553-434c-99b2-f687891c9dc7', 'bfeb9ff2e41951cbad30d11c53d878d72fd677aa6577e2dcacaf40e6a8b42f60', '2026-05-11 16:32:31.745247+00', '20260113224512_update_is_system_to_company_role_default_false', NULL, NULL, '2026-05-11 16:32:31.742778+00', 1);
INSERT INTO public._prisma_migrations VALUES ('dc989e0d-35bf-4ef5-a101-9733cc4bb37d', 'd46a5ab84d49b754a04e61a846e413cceee4b553ecaff67ac56b566ebf9bd04e', '2026-05-11 16:32:31.716419+00', '20260106121730_add_assignment_terminal_and_assignment_cash_register_to_comapny_user', NULL, NULL, '2026-05-11 16:32:31.714957+00', 1);
INSERT INTO public._prisma_migrations VALUES ('8cc8571d-58cc-4512-a71a-12734c862270', '9e5353cf1c3f956bf875862e0a8e93ddc1677d3be0f99d3fca746567575b4666', '2026-05-11 16:32:31.731107+00', '20260106122858_create_user_assignments', NULL, NULL, '2026-05-11 16:32:31.716858+00', 1);
INSERT INTO public._prisma_migrations VALUES ('137541e0-b812-4b58-98a0-0939a325c6b0', '08fd68f2b11a235f827641e42ec21902e14c27f94c1d1cc2e58e3f21fe53a4a5', '2026-05-11 16:32:31.814511+00', '20260127165701_update_default_enum_to_driver_profile_step', NULL, NULL, '2026-05-11 16:32:31.801831+00', 1);
INSERT INTO public._prisma_migrations VALUES ('927974d7-9120-41e1-b13f-9b7d51451cb1', '3fc8cd4c5fc4fdb5daec3f503fa7ef334f12921c15333b7ab8e77b7b482aec1b', '2026-05-11 16:32:31.770219+00', '20260121180800_add_svg_seat_reference_to_bus_seat', NULL, NULL, '2026-05-11 16:32:31.74619+00', 1);
INSERT INTO public._prisma_migrations VALUES ('da2e9e68-f491-40f2-b2ff-61e0b4a562db', 'ae70456320f1f01d3ded468e506fee4b8db9a5b4502dc3be28800bed9f120c97', '2026-05-11 16:32:31.773011+00', '20260125154556_move_seat_business_fields_from_svgseat_to_busseat', NULL, NULL, '2026-05-11 16:32:31.770637+00', 1);
INSERT INTO public._prisma_migrations VALUES ('acb608af-1e43-4fe0-b6ee-3912995d9ad4', '1906b394ddf7340bc1ebda4e580179ed44863b056810659046ce78636dc8bb4c', '2026-05-11 16:32:31.778509+00', '20260126000833_remove_floor_to_bus_seat', NULL, NULL, '2026-05-11 16:32:31.773431+00', 1);
INSERT INTO public._prisma_migrations VALUES ('32d24367-1581-4e6f-a5f9-130dac6aed39', 'cf9855b27d7a91f3bd0c4f34e323f17a53bb5d231094e206d3757a7d17d5eea6', '2026-05-11 16:32:31.825779+00', '20260127170227_update_enum_driver_profile_step_remove', NULL, NULL, '2026-05-11 16:32:31.814922+00', 1);
INSERT INTO public._prisma_migrations VALUES ('87946534-1e77-4000-9278-f5e489b3e585', 'aa4f101608efe027a39510636fc0cee6b303151a82c25fcd863367496181990e', '2026-05-11 16:32:31.787189+00', '20260126003858_add_svg_layout_relations_to_bus_and_remove_bus_layout', NULL, NULL, '2026-05-11 16:32:31.779119+00', 1);
INSERT INTO public._prisma_migrations VALUES ('2efc41aa-fc5a-4628-9404-1f4ef7d79e97', 'e350c752d332a8b8fa417d2f8f8f5fe03db84a7016008a146fca96d9467a96e9', '2026-05-11 16:32:31.84824+00', '20260220162507_not_null_name_and_description_and_seats_and_vehicletypes_and_floor_to_svglayout', NULL, NULL, '2026-05-11 16:32:31.845669+00', 1);
INSERT INTO public._prisma_migrations VALUES ('74821315-7bca-4327-985e-23b17e429614', 'b5b421d17a2cd695a6cf6d2a14e033d78e9c620d8baf3f53d87912ee61fb07d1', '2026-05-11 16:32:31.830369+00', '20260129020600_addd_relations_to_reservation_to_indidentreport', NULL, NULL, '2026-05-11 16:32:31.826301+00', 1);
INSERT INTO public._prisma_migrations VALUES ('89d19760-cf72-4d3f-881a-6b2cf2a1d392', 'a04cf1b0cafa84dbd149db8c898a8f7885031a9a3fd5d4cdc8db978066e0c48f', '2026-05-11 16:32:31.842236+00', '20260220160940_add_name_and_description_and_seats_and_vehicletypes_to_svglayout', NULL, NULL, '2026-05-11 16:32:31.840785+00', 1);
INSERT INTO public._prisma_migrations VALUES ('c537a8bd-d481-4ac5-ad94-0fd37849e4dd', '6b10006afbb2ab8d15bfec09f1f445c5af7c908dd825c18c9aa03f45c875df70', '2026-05-11 16:32:31.838507+00', '20260203163046_add_trip_counter_per_driver', NULL, NULL, '2026-05-11 16:32:31.830902+00', 1);
INSERT INTO public._prisma_migrations VALUES ('584e8c14-168b-448c-aed6-6838a85fd67d', '32dfe82f436cb2bb2390a93911cc8aa0d3422c489c6aa2930f0e4fef528ebce8', '2026-05-11 16:32:31.844405+00', '20260220162404_add_floor_to_svglayout', NULL, NULL, '2026-05-11 16:32:31.842628+00', 1);
INSERT INTO public._prisma_migrations VALUES ('255aa72c-b9e7-4828-b42a-86391bcb1388', '3fbbb9dcf114d119d46aeac4932472d2e9ec757cc5d0ec02a61f35e15b062a45', '2026-05-11 16:32:31.852268+00', '20260220164937_remove_svgmarkup_to_svglayout_and_add_svgmarkup_to_svgfloor', NULL, NULL, '2026-05-11 16:32:31.850563+00', 1);
INSERT INTO public._prisma_migrations VALUES ('f60ef554-d439-4a08-8564-c03185cb486b', 'a548fda0f46af76958017ac555853c7be0589bd5de383ac411c4819646cd9d60', '2026-05-11 16:32:31.850143+00', '20260220163530_add_svgmarkup_to_svglayout', NULL, NULL, '2026-05-11 16:32:31.84872+00', 1);
INSERT INTO public._prisma_migrations VALUES ('28e0e677-8e08-4369-804a-f3e07832d3a0', 'c2caf2d6edb23fbddfce833cadba143dff52e15693d9d9b4acacf372abac1719', '2026-05-11 16:32:31.859643+00', '20260311170554_add_svg_layout_to_seat_vehicle', NULL, NULL, '2026-05-11 16:32:31.854286+00', 1);
INSERT INTO public._prisma_migrations VALUES ('0d37754e-5177-423c-b1fa-fb83f4d4043d', '4df3f81c4dc21cfdb45c4845edc253a47c6737801ce87b572535365c163228c4', '2026-05-11 16:32:31.864598+00', '20260325152822_delete_unique_svgidseat_to_seat', NULL, NULL, '2026-05-11 16:32:31.860114+00', 1);
INSERT INTO public._prisma_migrations VALUES ('c36328c8-176b-406a-93f4-c45e575e7f66', '31158305648aad7f9c57701d077b8158349d9d1273eebb55ff645cc289a6463e', '2026-05-11 16:32:31.868505+00', '20260325162128_add_unique_svgidseat_to_seat', NULL, NULL, '2026-05-11 16:32:31.865035+00', 1);
INSERT INTO public._prisma_migrations VALUES ('5c0a99cd-75c5-40fa-aff2-15d60c1ea0f2', '6e15ae9af91efd36ffd1a6c0d5fc51f8511788984ee7884d9099de0a8d5d3a7c', '2026-05-11 16:32:31.871454+00', '20260325163214_add_relations_to_vehicle_for_svglayout', NULL, NULL, '2026-05-11 16:32:31.868955+00', 1);
INSERT INTO public._prisma_migrations VALUES ('446e159d-89fd-4c08-9507-b6a8e8913929', 'cbacbe5ebf6be79038242517bb00c0457667665c6f21c6c0a97d694f3dbc19be', '2026-05-11 16:32:31.873295+00', '20260325164518_add_column_svglayout_id_to_seat', NULL, NULL, '2026-05-11 16:32:31.871885+00', 1);
INSERT INTO public._prisma_migrations VALUES ('e0293e8f-4ca3-4bb7-b974-03105beeebfd', 'fbdd7fafed4d9646ee3fe58f82a191381748843f6bbfdb7fded1f2f6848f6414', '2026-05-11 16:32:31.875763+00', '20260325190731_add_column_key_svg_to_seat', NULL, NULL, '2026-05-11 16:32:31.873691+00', 1);
INSERT INTO public._prisma_migrations VALUES ('ed50af8f-4569-462b-8a33-4e7ac64d3052', '5a3e4e40057cbb9f3a1db578a8ae34a5852955736b0d763601f6c8c3ebfa1f6c', '2026-05-11 16:32:31.881925+00', '20260403194045_add_privsion_create_and_facturador_interno_and_key_to_company_tenant', NULL, NULL, '2026-05-11 16:32:31.876204+00', 1);
INSERT INTO public._prisma_migrations VALUES ('23c7442f-8c9d-472a-a98d-035a10ffea5f', '498174a001a7df25cd02b7979cc8b8044bbcd41a6f20040b0336fb9b549b87cc', '2026-06-09 14:57:51.142084+00', '20260609145751_add_package_price_per_m3_to_bus', NULL, NULL, '2026-06-09 14:57:51.13755+00', 1);
INSERT INTO public._prisma_migrations VALUES ('c5ad79b9-2a0c-4568-9a7d-0382e52bed9a', '9d454e78ede996ed54e2be6dca2ef237a0b6288cc0c20f61d52fadb4ce782bf7', '2026-05-11 16:32:31.889069+00', '20260403223656_add_column_domain_to_company_tenant_and_uniques_columns_name_ruc', NULL, NULL, '2026-05-11 16:32:31.884084+00', 1);
INSERT INTO public._prisma_migrations VALUES ('f2a29518-d784-46e1-aef3-26c4fb042ef3', '62a082b1f7c7cf3fba4c1cea31a5571d71d5c992a63e3199626dae0f568637e1', '2026-05-11 16:32:31.893256+00', '20260415184731_add_relations_to_companytenant_for_notification_companytenant', NULL, NULL, '2026-05-11 16:32:31.889509+00', 1);
INSERT INTO public._prisma_migrations VALUES ('6064fb12-e48a-459c-a66f-a40d56ade82d', 'fbf2d0eb4803f6196d7c03a704be93aa4fc632deb2723fe656f58d64e70ebe6a', '2026-05-11 16:32:31.926855+00', '20260422210510_refactor_chat_relations', NULL, NULL, '2026-05-11 16:32:31.893868+00', 1);
INSERT INTO public._prisma_migrations VALUES ('bae20430-7fff-4e84-8159-e1422da5524d', '9d01fe744a83521a1ed9707badb83621498cb6079eb21beb26dc4f1ae27bc209', '2026-06-09 16:29:55.769677+00', '20260609162955_update_encomienda_recipient_and_shipment_fields', NULL, NULL, '2026-06-09 16:29:55.744787+00', 1);
INSERT INTO public._prisma_migrations VALUES ('d0f9b21c-a929-4861-90fd-7d869dc8f36f', '07fa91760f0a7056676e2037d9e335b7a95eeeae5460fe013cd9fd26a4081313', '2026-05-11 16:32:31.932321+00', '20260422221039_add_delivered_to_message', NULL, NULL, '2026-05-11 16:32:31.927427+00', 1);
INSERT INTO public._prisma_migrations VALUES ('95cf492c-47ab-473b-9691-aa265b451738', 'ebc58fec826b9582b5ded18b0d11a1ed96f0e6d2359f6960b77fc06c4b3b03d9', '2026-06-05 23:11:49.469694+00', '20260605231149_refactor_code_unique_tocash_register', NULL, NULL, '2026-06-05 23:11:49.386656+00', 1);
INSERT INTO public._prisma_migrations VALUES ('e06c072a-e28c-41c3-b731-d17312508a42', '889a06e97a24b8e84ba368d47baf0047366c9bcb2e0dba6094bb146c135ff424', '2026-07-07 17:46:25.704109+00', '20260707174625_add_isactive_to_companyrole', NULL, NULL, '2026-07-07 17:46:25.604826+00', 1);
INSERT INTO public._prisma_migrations VALUES ('5497004c-6a40-412e-831b-9775538349c1', '048f398b55e3a3dfc0a5f5dc223d2e831068673e230320baa238fd1074836888', '2026-06-08 00:58:28.574987+00', '20260608005828_add_client_passenger_to_reservation_bus', NULL, NULL, '2026-06-08 00:58:28.512297+00', 1);
INSERT INTO public._prisma_migrations VALUES ('0fa77812-a393-4ce7-95cf-fdb53e7f7493', 'e8fc6a792a5b894a14c1725514b6e6a47553954e00638442ce69185b7ebd506e', '2026-06-24 21:46:50.50935+00', '20260624214650_add_is_active_to_chofer', NULL, NULL, '2026-06-24 21:46:50.439608+00', 1);
INSERT INTO public._prisma_migrations VALUES ('62955bef-00bc-45d3-8301-fbd090dbb533', '14f3a9b50bc4a9fe48e949482d9907fef5f3426d3c95473ddc02684fb8ae9fce', '2026-06-08 22:12:02.973366+00', '20260608221202_add_precioencomiendas_to_bus', NULL, NULL, '2026-06-08 22:12:02.889477+00', 1);
INSERT INTO public._prisma_migrations VALUES ('a9f2b9c8-b111-49ea-8f83-65ba5322e1a9', 'f23a10b543bb45dacb9efbc13a92d35bff683d9506e9016d9029a4de41856e87', '2026-06-09 13:42:16.830113+00', '20260609134216_replace_max_size_with_package_dimensions', NULL, NULL, '2026-06-09 13:42:16.732731+00', 1);
INSERT INTO public._prisma_migrations VALUES ('45b9672d-0f2f-4aed-a524-eb683a16df89', '9076b23661d20de30c0ec3a49d9a3fb0619a218153083f43358bf092bcbc8092', '2026-06-09 14:10:54.807912+00', '20260609141054_split_package_limits_and_cargo_capacity_on_bus', NULL, NULL, '2026-06-09 14:10:54.792065+00', 1);
INSERT INTO public._prisma_migrations VALUES ('323054c0-a998-4c5c-b498-cd4e21317ec4', '6464ea2f1c9702eadbca5285c103c8edb1a348fe795c9428052a702daa8672f8', '2026-06-28 22:57:33.38836+00', '20260628225733_update_relations_for_route_to_busavailability', NULL, NULL, '2026-06-28 22:57:33.316058+00', 1);
INSERT INTO public._prisma_migrations VALUES ('0eb73ecb-b876-4c14-af97-2a5975f40626', '6865a403c74651ddac639385d97508959a9809c4db07d768ed3d46c3886d3f76', '2026-06-09 14:56:37.443664+00', '20260609145637_add_package_price_per_kg_to_bus', NULL, NULL, '2026-06-09 14:56:37.37951+00', 1);
INSERT INTO public._prisma_migrations VALUES ('b9cc5af2-afa2-4827-9822-d8def0987d46', '72cb6aa6b7ae96fcf715055eafbf50e8a7408d44f4ee20e6e9f1c71a424f029d', '2026-06-29 17:37:14.616124+00', '20260629173714_add_status_to_bus_availability', NULL, NULL, '2026-06-29 17:37:14.565225+00', 1);
INSERT INTO public._prisma_migrations VALUES ('b1510181-a5f9-47f4-9dab-60e61fe12945', '37d4609f33739c05291303e76af867dc85e9981295f6c6164373e71e610f34e8', '2026-07-07 19:28:03.445881+00', '20260707192803_add_name_to_permissioncompany', NULL, NULL, '2026-07-07 19:28:03.411424+00', 1);
INSERT INTO public._prisma_migrations VALUES ('6a1bebca-8ead-46b6-8850-aa31251863ae', '9012a9b5b8e6cdedf81ec29e2e79c2c425bf5423e060f7474c5371b840fb23eb', '2026-07-02 00:56:39.726706+00', '20260702005639_logo_optional_data_public_comapany', NULL, NULL, '2026-07-02 00:56:39.712532+00', 1);
INSERT INTO public._prisma_migrations VALUES ('7b6bfe35-4fd8-46ec-8f75-bec5f83b682f', '46ce23f2b35fc455eebf225ec3c2116f5554f2e5e96f9788245aea9575373666', '2026-07-02 23:19:51.324843+00', '20260702231951_add_description_optional_companyrole', NULL, NULL, '2026-07-02 23:19:51.301311+00', 1);
INSERT INTO public._prisma_migrations VALUES ('cdbf7a07-584d-4acd-aa93-210e62d5215a', 'bfef5d232f9cb5b16688030af9ffd8ff332661a9d67bcaa3f703f8c412e27f0d', '2026-07-06 23:43:18.494433+00', '20260706234318_add_date_to_company_permission', NULL, NULL, '2026-07-06 23:43:18.443588+00', 1);
INSERT INTO public._prisma_migrations VALUES ('4ce13ab0-5dba-4bd5-93a1-8483393f4e80', '57f806dcdadbaba856567872ef5de1cd53441612f0e31d2f1f0742bb806315ee', '2026-07-07 19:53:24.08393+00', '20260707195324_add_category_permission_enum', NULL, NULL, '2026-07-07 19:53:24.045202+00', 1);
INSERT INTO public._prisma_migrations VALUES ('701090e0-1478-4f16-9ccf-8a1b9183be2c', 'f4644b8f7d4008277d06777a88487ae8c9c1cc6af05fba913e34339741fc6dd0', '2026-07-07 19:55:56.168449+00', '20260707195556_add_company_module_permissions', NULL, NULL, '2026-07-07 19:55:56.080568+00', 1);
INSERT INTO public._prisma_migrations VALUES ('1297f908-9ce3-4854-9313-8d6bf05b965b', '5b2af6dac6c3156ece8404be81c5598372c63f5e4a81d92f66e9fa7e88f9f889', '2026-07-07 20:05:48.494368+00', '20260707200548_add_company_modules_and_permission_categories', NULL, NULL, '2026-07-07 20:05:48.455999+00', 1);


--
-- PostgreSQL database dump complete
--

\unrestrict 930YQNtvIsEsTZkgcKTZhrGZDlWzVFqPTwMSyxM9xgG6JhfBnkfR1Slsgi66Qcl

