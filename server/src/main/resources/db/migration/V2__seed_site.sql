-- The site for the prototype: the same buildings, floors, spaces and sensors as the client's sample data
-- (client/src/features/shared/data). There is no screen to create these; this is the whole site.
-- 6 buildings, 21 floors, 309 spaces, 231 sensors (all presence sensors).
-- A space without a sensor uses QR check-in. Sensor battery, signal and occupancy stay empty until the first uplink.

-- Euralille Tower

INSERT INTO building (name, area, map_x, map_y, kind) VALUES ('Euralille Tower', 'Euralille · Lille', 17, 33, 'TOWER');

INSERT INTO floor (building_id, name, level)
SELECT b.id, v.name, v.level FROM building b CROSS JOIN (VALUES
    ('Floor 1', 1), ('Floor 2', 2), ('Floor 3', 3), ('Floor 4', 4),
    ('Floor 5', 5)
) AS v (name, level)
WHERE b.name = 'Euralille Tower';

-- Euralille Tower · Floor 1: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Agora', 12), ('Bloom', 6)
) AS v (name, capacity)
WHERE b.name = 'Euralille Tower' AND f.level = 1;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('D-101'), ('D-102'), ('D-103'), ('D-104'), ('D-105'), ('D-106'), ('D-107'), ('D-108')
) AS v (name)
WHERE b.name = 'Euralille Tower' AND f.level = 1;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-agora', 'Agora'), ('room-sensor-bloom', 'Bloom'), ('desk-sensor-101', 'D-101'),
    ('desk-sensor-102', 'D-102'), ('desk-sensor-103', 'D-103'), ('desk-sensor-104', 'D-104'),
    ('desk-sensor-105', 'D-105'), ('desk-sensor-106', 'D-106'), ('desk-sensor-107', 'D-107'),
    ('desk-sensor-108', 'D-108')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Euralille Tower' AND f.level = 1;

-- Euralille Tower · Floor 2: 3 rooms, 12 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Cobalt', 4), ('Dune', 4), ('Ember', 8)
) AS v (name, capacity)
WHERE b.name = 'Euralille Tower' AND f.level = 2;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('D-201'), ('D-202'), ('D-203'), ('D-204'), ('D-205'), ('D-206'), ('D-207'), ('D-208'),
    ('D-209'), ('D-210'), ('D-211'), ('D-212')
) AS v (name)
WHERE b.name = 'Euralille Tower' AND f.level = 2;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-cobalt', 'Cobalt'), ('room-sensor-dune', 'Dune'), ('room-sensor-ember', 'Ember'),
    ('desk-sensor-201', 'D-201'), ('desk-sensor-202', 'D-202'), ('desk-sensor-203', 'D-203'),
    ('desk-sensor-204', 'D-204'), ('desk-sensor-205', 'D-205'), ('desk-sensor-206', 'D-206'),
    ('desk-sensor-207', 'D-207'), ('desk-sensor-208', 'D-208')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Euralille Tower' AND f.level = 2;

-- Euralille Tower · Floor 3: 4 rooms, 20 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Atlas', 8), ('Boreal', 4), ('Cedar', 6), ('Delta', 10)
) AS v (name, capacity)
WHERE b.name = 'Euralille Tower' AND f.level = 3;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('D-01'), ('D-02'), ('D-03'), ('D-04'), ('D-05'), ('D-06'), ('D-07'), ('D-08'),
    ('D-09'), ('D-10'), ('D-11'), ('D-12'), ('D-13'), ('D-14'), ('D-15'), ('D-16'),
    ('D-17'), ('D-18'), ('D-19'), ('D-20')
) AS v (name)
WHERE b.name = 'Euralille Tower' AND f.level = 3;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-atlas', 'Atlas'), ('room-sensor-boreal', 'Boreal'), ('room-sensor-cedar', 'Cedar'),
    ('room-sensor-delta', 'Delta'), ('desk-sensor-01', 'D-01'), ('desk-sensor-02', 'D-02'),
    ('desk-sensor-03', 'D-03'), ('desk-sensor-04', 'D-04'), ('desk-sensor-05', 'D-05'),
    ('desk-sensor-06', 'D-06'), ('desk-sensor-07', 'D-07'), ('desk-sensor-08', 'D-08'),
    ('desk-sensor-09', 'D-09'), ('desk-sensor-10', 'D-10')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Euralille Tower' AND f.level = 3;

-- Euralille Tower · Floor 4: 3 rooms, 12 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Summit', 12), ('Ridge', 6), ('Crest', 4)
) AS v (name, capacity)
WHERE b.name = 'Euralille Tower' AND f.level = 4;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('D-401'), ('D-402'), ('D-403'), ('D-404'), ('D-405'), ('D-406'), ('D-407'), ('D-408'),
    ('D-409'), ('D-410'), ('D-411'), ('D-412')
) AS v (name)
WHERE b.name = 'Euralille Tower' AND f.level = 4;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-summit', 'Summit'), ('room-sensor-ridge', 'Ridge'), ('room-sensor-crest', 'Crest'),
    ('desk-sensor-d-401', 'D-401'), ('desk-sensor-d-402', 'D-402'), ('desk-sensor-d-403', 'D-403'),
    ('desk-sensor-d-404', 'D-404'), ('desk-sensor-d-405', 'D-405'), ('desk-sensor-d-406', 'D-406'),
    ('desk-sensor-d-407', 'D-407'), ('desk-sensor-d-408', 'D-408'), ('desk-sensor-d-409', 'D-409'),
    ('desk-sensor-d-410', 'D-410'), ('desk-sensor-d-411', 'D-411'), ('desk-sensor-d-412', 'D-412')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Euralille Tower' AND f.level = 4;

-- Euralille Tower · Floor 5: 2 rooms, 12 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Skyline', 20), ('Horizon', 8)
) AS v (name, capacity)
WHERE b.name = 'Euralille Tower' AND f.level = 5;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('D-501'), ('D-502'), ('D-503'), ('D-504'), ('D-505'), ('D-506'), ('D-507'), ('D-508'),
    ('D-509'), ('D-510'), ('D-511'), ('D-512')
) AS v (name)
WHERE b.name = 'Euralille Tower' AND f.level = 5;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-skyline', 'Skyline'), ('room-sensor-horizon', 'Horizon'), ('desk-sensor-d-501', 'D-501'),
    ('desk-sensor-d-502', 'D-502'), ('desk-sensor-d-503', 'D-503'), ('desk-sensor-d-504', 'D-504'),
    ('desk-sensor-d-505', 'D-505'), ('desk-sensor-d-506', 'D-506'), ('desk-sensor-d-507', 'D-507'),
    ('desk-sensor-d-508', 'D-508')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Euralille Tower' AND f.level = 5;

-- Gare Saint-Sauveur Hub

INSERT INTO building (name, area, map_x, map_y, kind) VALUES ('Gare Saint-Sauveur Hub', 'Lille centre', 46, 22, 'STATION');

INSERT INTO floor (building_id, name, level)
SELECT b.id, v.name, v.level FROM building b CROSS JOIN (VALUES
    ('Ground floor', 0), ('Floor 1', 1), ('Floor 2', 2)
) AS v (name, level)
WHERE b.name = 'Gare Saint-Sauveur Hub';

-- Gare Saint-Sauveur Hub · Ground floor: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Platform', 16), ('Signal', 4)
) AS v (name, capacity)
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 0;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('G-001'), ('G-002'), ('G-003'), ('G-004'), ('G-005'), ('G-006'), ('G-007'), ('G-008')
) AS v (name)
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 0;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-platform', 'Platform'), ('room-sensor-signal', 'Signal')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 0;

-- Gare Saint-Sauveur Hub · Floor 1: 3 rooms, 16 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Rail', 6), ('Ticket', 4), ('Depot', 10)
) AS v (name, capacity)
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 1;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('G-101'), ('G-102'), ('G-103'), ('G-104'), ('G-105'), ('G-106'), ('G-107'), ('G-108'),
    ('G-109'), ('G-110'), ('G-111'), ('G-112'), ('G-113'), ('G-114'), ('G-115'), ('G-116')
) AS v (name)
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 1;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-rail', 'Rail'), ('room-sensor-ticket', 'Ticket'), ('room-sensor-depot', 'Depot'),
    ('desk-sensor-g-101', 'G-101'), ('desk-sensor-g-102', 'G-102'), ('desk-sensor-g-103', 'G-103'),
    ('desk-sensor-g-104', 'G-104'), ('desk-sensor-g-105', 'G-105'), ('desk-sensor-g-106', 'G-106'),
    ('desk-sensor-g-107', 'G-107'), ('desk-sensor-g-108', 'G-108'), ('desk-sensor-g-109', 'G-109'),
    ('desk-sensor-g-110', 'G-110'), ('desk-sensor-g-111', 'G-111'), ('desk-sensor-g-112', 'G-112')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 1;

-- Gare Saint-Sauveur Hub · Floor 2: 2 rooms, 12 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Junction', 8), ('Relay', 4)
) AS v (name, capacity)
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 2;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('G-201'), ('G-202'), ('G-203'), ('G-204'), ('G-205'), ('G-206'), ('G-207'), ('G-208'),
    ('G-209'), ('G-210'), ('G-211'), ('G-212')
) AS v (name)
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 2;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-junction', 'Junction'), ('room-sensor-relay', 'Relay'), ('desk-sensor-g-201', 'G-201'),
    ('desk-sensor-g-202', 'G-202'), ('desk-sensor-g-203', 'G-203'), ('desk-sensor-g-204', 'G-204'),
    ('desk-sensor-g-205', 'G-205'), ('desk-sensor-g-206', 'G-206'), ('desk-sensor-g-207', 'G-207'),
    ('desk-sensor-g-208', 'G-208'), ('desk-sensor-g-209', 'G-209'), ('desk-sensor-g-210', 'G-210'),
    ('desk-sensor-g-211', 'G-211'), ('desk-sensor-g-212', 'G-212')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Gare Saint-Sauveur Hub' AND f.level = 2;

-- Atelier Vauban

INSERT INTO building (name, area, map_x, map_y, kind) VALUES ('Atelier Vauban', 'Vauban · Lille', 80, 30, 'WORKSHOP');

INSERT INTO floor (building_id, name, level)
SELECT b.id, v.name, v.level FROM building b CROSS JOIN (VALUES
    ('Ground floor', 0), ('Floor 1', 1), ('Floor 2', 2), ('Floor 3', 3)
) AS v (name, level)
WHERE b.name = 'Atelier Vauban';

-- Atelier Vauban · Ground floor: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Forge', 12), ('Loom', 6)
) AS v (name, capacity)
WHERE b.name = 'Atelier Vauban' AND f.level = 0;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('V-001'), ('V-002'), ('V-003'), ('V-004'), ('V-005'), ('V-006'), ('V-007'), ('V-008')
) AS v (name)
WHERE b.name = 'Atelier Vauban' AND f.level = 0;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-forge', 'Forge'), ('room-sensor-loom', 'Loom'), ('desk-sensor-v-001', 'V-001'),
    ('desk-sensor-v-002', 'V-002'), ('desk-sensor-v-003', 'V-003'), ('desk-sensor-v-004', 'V-004'),
    ('desk-sensor-v-005', 'V-005'), ('desk-sensor-v-006', 'V-006'), ('desk-sensor-v-007', 'V-007'),
    ('desk-sensor-v-008', 'V-008')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Atelier Vauban' AND f.level = 0;

-- Atelier Vauban · Floor 1: 3 rooms, 12 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Kiln', 4), ('Anvil', 8), ('Lathe', 4)
) AS v (name, capacity)
WHERE b.name = 'Atelier Vauban' AND f.level = 1;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('V-101'), ('V-102'), ('V-103'), ('V-104'), ('V-105'), ('V-106'), ('V-107'), ('V-108'),
    ('V-109'), ('V-110'), ('V-111'), ('V-112')
) AS v (name)
WHERE b.name = 'Atelier Vauban' AND f.level = 1;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-kiln', 'Kiln'), ('room-sensor-anvil', 'Anvil'), ('room-sensor-lathe', 'Lathe'),
    ('desk-sensor-v-101', 'V-101'), ('desk-sensor-v-102', 'V-102'), ('desk-sensor-v-103', 'V-103'),
    ('desk-sensor-v-104', 'V-104'), ('desk-sensor-v-105', 'V-105'), ('desk-sensor-v-106', 'V-106'),
    ('desk-sensor-v-107', 'V-107'), ('desk-sensor-v-108', 'V-108')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Atelier Vauban' AND f.level = 1;

-- Atelier Vauban · Floor 2: 3 rooms, 16 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Chisel', 6), ('Easel', 4), ('Press', 10)
) AS v (name, capacity)
WHERE b.name = 'Atelier Vauban' AND f.level = 2;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('V-201'), ('V-202'), ('V-203'), ('V-204'), ('V-205'), ('V-206'), ('V-207'), ('V-208'),
    ('V-209'), ('V-210'), ('V-211'), ('V-212'), ('V-213'), ('V-214'), ('V-215'), ('V-216')
) AS v (name)
WHERE b.name = 'Atelier Vauban' AND f.level = 2;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-chisel', 'Chisel'), ('room-sensor-easel', 'Easel'), ('room-sensor-press', 'Press'),
    ('desk-sensor-v-201', 'V-201'), ('desk-sensor-v-202', 'V-202'), ('desk-sensor-v-203', 'V-203'),
    ('desk-sensor-v-204', 'V-204'), ('desk-sensor-v-205', 'V-205'), ('desk-sensor-v-206', 'V-206'),
    ('desk-sensor-v-207', 'V-207'), ('desk-sensor-v-208', 'V-208'), ('desk-sensor-v-209', 'V-209'),
    ('desk-sensor-v-210', 'V-210'), ('desk-sensor-v-211', 'V-211'), ('desk-sensor-v-212', 'V-212')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Atelier Vauban' AND f.level = 2;

-- Atelier Vauban · Floor 3: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Atelier', 14), ('Studio', 6)
) AS v (name, capacity)
WHERE b.name = 'Atelier Vauban' AND f.level = 3;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('V-301'), ('V-302'), ('V-303'), ('V-304'), ('V-305'), ('V-306'), ('V-307'), ('V-308')
) AS v (name)
WHERE b.name = 'Atelier Vauban' AND f.level = 3;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-atelier', 'Atelier'), ('room-sensor-studio', 'Studio'), ('desk-sensor-v-301', 'V-301'),
    ('desk-sensor-v-302', 'V-302'), ('desk-sensor-v-303', 'V-303'), ('desk-sensor-v-304', 'V-304'),
    ('desk-sensor-v-305', 'V-305'), ('desk-sensor-v-306', 'V-306'), ('desk-sensor-v-307', 'V-307'),
    ('desk-sensor-v-308', 'V-308')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Atelier Vauban' AND f.level = 3;

-- Roubaix Mill

INSERT INTO building (name, area, map_x, map_y, kind) VALUES ('Roubaix Mill', 'Roubaix', 74, 76, 'MILL');

INSERT INTO floor (building_id, name, level)
SELECT b.id, v.name, v.level FROM building b CROSS JOIN (VALUES
    ('Ground floor', 0), ('Floor 1', 1), ('Floor 2', 2), ('Floor 3', 3)
) AS v (name, level)
WHERE b.name = 'Roubaix Mill';

-- Roubaix Mill · Ground floor: 3 rooms, 16 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Spindle', 12), ('Bobbin', 6), ('Weave', 8)
) AS v (name, capacity)
WHERE b.name = 'Roubaix Mill' AND f.level = 0;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('R-001'), ('R-002'), ('R-003'), ('R-004'), ('R-005'), ('R-006'), ('R-007'), ('R-008'),
    ('R-009'), ('R-010'), ('R-011'), ('R-012'), ('R-013'), ('R-014'), ('R-015'), ('R-016')
) AS v (name)
WHERE b.name = 'Roubaix Mill' AND f.level = 0;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-spindle', 'Spindle'), ('room-sensor-bobbin', 'Bobbin'), ('room-sensor-weave', 'Weave'),
    ('desk-sensor-r-001', 'R-001'), ('desk-sensor-r-002', 'R-002'), ('desk-sensor-r-003', 'R-003'),
    ('desk-sensor-r-004', 'R-004'), ('desk-sensor-r-005', 'R-005'), ('desk-sensor-r-006', 'R-006'),
    ('desk-sensor-r-007', 'R-007'), ('desk-sensor-r-008', 'R-008')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Roubaix Mill' AND f.level = 0;

-- Roubaix Mill · Floor 1: 2 rooms, 16 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Thread', 4), ('Needle', 4)
) AS v (name, capacity)
WHERE b.name = 'Roubaix Mill' AND f.level = 1;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('R-101'), ('R-102'), ('R-103'), ('R-104'), ('R-105'), ('R-106'), ('R-107'), ('R-108'),
    ('R-109'), ('R-110'), ('R-111'), ('R-112'), ('R-113'), ('R-114'), ('R-115'), ('R-116')
) AS v (name)
WHERE b.name = 'Roubaix Mill' AND f.level = 1;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-thread', 'Thread'), ('room-sensor-needle', 'Needle'), ('desk-sensor-r-101', 'R-101'),
    ('desk-sensor-r-102', 'R-102'), ('desk-sensor-r-103', 'R-103'), ('desk-sensor-r-104', 'R-104'),
    ('desk-sensor-r-105', 'R-105'), ('desk-sensor-r-106', 'R-106'), ('desk-sensor-r-107', 'R-107'),
    ('desk-sensor-r-108', 'R-108'), ('desk-sensor-r-109', 'R-109'), ('desk-sensor-r-110', 'R-110'),
    ('desk-sensor-r-111', 'R-111'), ('desk-sensor-r-112', 'R-112')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Roubaix Mill' AND f.level = 1;

-- Roubaix Mill · Floor 2: 4 rooms, 12 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Cotton', 10), ('Linen', 6), ('Silk', 4), ('Wool', 8)
) AS v (name, capacity)
WHERE b.name = 'Roubaix Mill' AND f.level = 2;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('R-201'), ('R-202'), ('R-203'), ('R-204'), ('R-205'), ('R-206'), ('R-207'), ('R-208'),
    ('R-209'), ('R-210'), ('R-211'), ('R-212')
) AS v (name)
WHERE b.name = 'Roubaix Mill' AND f.level = 2;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-cotton', 'Cotton'), ('room-sensor-linen', 'Linen'), ('room-sensor-silk', 'Silk'),
    ('room-sensor-wool', 'Wool'), ('desk-sensor-r-201', 'R-201'), ('desk-sensor-r-202', 'R-202'),
    ('desk-sensor-r-203', 'R-203'), ('desk-sensor-r-204', 'R-204'), ('desk-sensor-r-205', 'R-205'),
    ('desk-sensor-r-206', 'R-206'), ('desk-sensor-r-207', 'R-207'), ('desk-sensor-r-208', 'R-208'),
    ('desk-sensor-r-209', 'R-209'), ('desk-sensor-r-210', 'R-210'), ('desk-sensor-r-211', 'R-211'),
    ('desk-sensor-r-212', 'R-212')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Roubaix Mill' AND f.level = 2;

-- Roubaix Mill · Floor 3: 2 rooms, 20 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Chimney', 16), ('Loft', 6)
) AS v (name, capacity)
WHERE b.name = 'Roubaix Mill' AND f.level = 3;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('R-301'), ('R-302'), ('R-303'), ('R-304'), ('R-305'), ('R-306'), ('R-307'), ('R-308'),
    ('R-309'), ('R-310'), ('R-311'), ('R-312'), ('R-313'), ('R-314'), ('R-315'), ('R-316'),
    ('R-317'), ('R-318'), ('R-319'), ('R-320')
) AS v (name)
WHERE b.name = 'Roubaix Mill' AND f.level = 3;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-chimney', 'Chimney'), ('room-sensor-loft', 'Loft'), ('desk-sensor-r-301', 'R-301'),
    ('desk-sensor-r-302', 'R-302'), ('desk-sensor-r-303', 'R-303'), ('desk-sensor-r-304', 'R-304'),
    ('desk-sensor-r-305', 'R-305'), ('desk-sensor-r-306', 'R-306'), ('desk-sensor-r-307', 'R-307'),
    ('desk-sensor-r-308', 'R-308'), ('desk-sensor-r-309', 'R-309'), ('desk-sensor-r-310', 'R-310'),
    ('desk-sensor-r-311', 'R-311'), ('desk-sensor-r-312', 'R-312')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Roubaix Mill' AND f.level = 3;

-- Haute-Borne Lab

INSERT INTO building (name, area, map_x, map_y, kind) VALUES ('Haute-Borne Lab', 'Villeneuve-d''Ascq', 44, 68, 'LAB');

INSERT INTO floor (building_id, name, level)
SELECT b.id, v.name, v.level FROM building b CROSS JOIN (VALUES
    ('Ground floor', 0), ('Floor 1', 1), ('Floor 2', 2)
) AS v (name, level)
WHERE b.name = 'Haute-Borne Lab';

-- Haute-Borne Lab · Ground floor: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Orbit', 10), ('Pulse', 4)
) AS v (name, capacity)
WHERE b.name = 'Haute-Borne Lab' AND f.level = 0;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('H-001'), ('H-002'), ('H-003'), ('H-004'), ('H-005'), ('H-006'), ('H-007'), ('H-008')
) AS v (name)
WHERE b.name = 'Haute-Borne Lab' AND f.level = 0;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-orbit', 'Orbit'), ('room-sensor-pulse', 'Pulse')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Haute-Borne Lab' AND f.level = 0;

-- Haute-Borne Lab · Floor 1: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Prism', 6), ('Vector', 4)
) AS v (name, capacity)
WHERE b.name = 'Haute-Borne Lab' AND f.level = 1;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('H-101'), ('H-102'), ('H-103'), ('H-104'), ('H-105'), ('H-106'), ('H-107'), ('H-108')
) AS v (name)
WHERE b.name = 'Haute-Borne Lab' AND f.level = 1;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-prism', 'Prism'), ('room-sensor-vector', 'Vector'), ('desk-sensor-h-101', 'H-101'),
    ('desk-sensor-h-102', 'H-102'), ('desk-sensor-h-103', 'H-103'), ('desk-sensor-h-104', 'H-104'),
    ('desk-sensor-h-105', 'H-105'), ('desk-sensor-h-106', 'H-106'), ('desk-sensor-h-107', 'H-107'),
    ('desk-sensor-h-108', 'H-108')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Haute-Borne Lab' AND f.level = 1;

-- Haute-Borne Lab · Floor 2: 3 rooms, 16 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Quantum', 12), ('Photon', 6), ('Ion', 4)
) AS v (name, capacity)
WHERE b.name = 'Haute-Borne Lab' AND f.level = 2;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('H-201'), ('H-202'), ('H-203'), ('H-204'), ('H-205'), ('H-206'), ('H-207'), ('H-208'),
    ('H-209'), ('H-210'), ('H-211'), ('H-212'), ('H-213'), ('H-214'), ('H-215'), ('H-216')
) AS v (name)
WHERE b.name = 'Haute-Borne Lab' AND f.level = 2;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-quantum', 'Quantum'), ('room-sensor-photon', 'Photon'), ('room-sensor-ion', 'Ion'),
    ('desk-sensor-h-201', 'H-201'), ('desk-sensor-h-202', 'H-202'), ('desk-sensor-h-203', 'H-203'),
    ('desk-sensor-h-204', 'H-204'), ('desk-sensor-h-205', 'H-205'), ('desk-sensor-h-206', 'H-206'),
    ('desk-sensor-h-207', 'H-207'), ('desk-sensor-h-208', 'H-208'), ('desk-sensor-h-209', 'H-209'),
    ('desk-sensor-h-210', 'H-210'), ('desk-sensor-h-211', 'H-211'), ('desk-sensor-h-212', 'H-212')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Haute-Borne Lab' AND f.level = 2;

-- Citadelle House

INSERT INTO building (name, area, map_x, map_y, kind) VALUES ('Citadelle House', 'Lambersart', 15, 76, 'HOUSE');

INSERT INTO floor (building_id, name, level)
SELECT b.id, v.name, v.level FROM building b CROSS JOIN (VALUES
    ('Ground floor', 0), ('Floor 1', 1)
) AS v (name, level)
WHERE b.name = 'Citadelle House';

-- Citadelle House · Ground floor: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Bastion', 6), ('Moat', 4)
) AS v (name, capacity)
WHERE b.name = 'Citadelle House' AND f.level = 0;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('C-001'), ('C-002'), ('C-003'), ('C-004'), ('C-005'), ('C-006'), ('C-007'), ('C-008')
) AS v (name)
WHERE b.name = 'Citadelle House' AND f.level = 0;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-bastion', 'Bastion'), ('room-sensor-moat', 'Moat')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Citadelle House' AND f.level = 0;

-- Citadelle House · Floor 1: 2 rooms, 8 desks
INSERT INTO space (floor_id, name, type, capacity)
SELECT f.id, v.name, 'ROOM', v.capacity FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('Rampart', 8), ('Tower', 4)
) AS v (name, capacity)
WHERE b.name = 'Citadelle House' AND f.level = 1;
INSERT INTO space (floor_id, name, type)
SELECT f.id, v.name, 'DESK' FROM floor f JOIN building b ON b.id = f.building_id CROSS JOIN (VALUES
    ('C-101'), ('C-102'), ('C-103'), ('C-104'), ('C-105'), ('C-106'), ('C-107'), ('C-108')
) AS v (name)
WHERE b.name = 'Citadelle House' AND f.level = 1;
INSERT INTO sensor (device_id, space_id)
SELECT v.device_id, s.id FROM space s JOIN floor f ON f.id = s.floor_id JOIN building b ON b.id = f.building_id JOIN (VALUES
    ('room-sensor-rampart', 'Rampart'), ('room-sensor-tower', 'Tower'), ('desk-sensor-c-101', 'C-101'),
    ('desk-sensor-c-102', 'C-102'), ('desk-sensor-c-103', 'C-103'), ('desk-sensor-c-104', 'C-104'),
    ('desk-sensor-c-105', 'C-105'), ('desk-sensor-c-106', 'C-106'), ('desk-sensor-c-107', 'C-107'),
    ('desk-sensor-c-108', 'C-108')
) AS v (device_id, space_name) ON v.space_name = s.name
WHERE b.name = 'Citadelle House' AND f.level = 1;
