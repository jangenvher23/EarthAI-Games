const script = this;

// script.attributes = {
//     showUI: true,
//     showLines: true,
//     showNodes: true,
// };

// ============================================================
// WAYPOINT SYSTEM — GAMEPLAY (регистрация, поиск пути)
// ============================================================

const waypointsMap = new Map();
const waypointsGroupsMap = new Map();
const wpPosA = new THREE.Vector3();

const wpSystem = {
    registerWaypoint: function(wp) {
        waypointsMap.set(wp.target.uuid, wp);
        this.updateWaypointGroup(wp);
    },
    
    unregisterWaypoint: function(wp) {
        waypointsMap.delete(wp.target.uuid);
        
        for (const groupArr of waypointsGroupsMap.values()) {
            const idx = groupArr.indexOf(wp);
            if (idx > -1) groupArr.splice(idx, 1);
        }
    },
    
    updateWaypointGroup: function(wp) {
        // Удаляем из старых групп
        for (const groupArr of waypointsGroupsMap.values()) {
            const idx = groupArr.indexOf(wp);
            if (idx > -1) groupArr.splice(idx, 1);
        }
        
        // Добавляем в актуальную группу
        const group = wp.attributes?.group || '';
        let groupArr = waypointsGroupsMap.get(group);
        if (!groupArr) {
            groupArr = [];
            waypointsGroupsMap.set(group, groupArr);
        }
        groupArr.push(wp);
    },

    getConnectionsFor: function(waypoint) {
        const groupName = waypoint.attributes?.group;
        
        const connected = [];
        const myId = waypoint.target.uuid;
        
        // 1. Проверяем прямые соединения по uuid из атрибутов
        const connections = waypoint.attributes?.connections || [];
        if (connections.length > 0) {
            for (const conn of connections) {
                const targetWp = waypointsMap.get(conn.uuid);
                if (targetWp && targetWp.target) connected.push(targetWp);
            }
        } else if (groupName) {
            // FALLBACK: Если нет явных connections, но есть группа, ищем пути по всей той же группе
            const groupArr = waypointsGroupsMap.get(groupName) || [];
            if (groupArr) {
                for (const wp of groupArr) {
                    if (wp !== waypoint && wp.target) {
                        connected.push(wp);
                    }
                }
            }
        } else {
            // Если нет ни связей, ни группы - ищем вообще по всем waypoints (глобальный fallback)
            for (const wp of waypointsMap.values()) {
                if (wp !== waypoint && wp.target) {
                    connected.push(wp);
                }
            }
        }
        
        // 2. Всегда проверяем обратные соединения (кто линкует нас с isBidirectional)
        // Это актуально только если связывали по UUID (не по группе)
        for (const wp of waypointsMap.values()) {
            if (wp === waypoint) continue;
            const wpConnections = wp.attributes?.connections || [];
            for (const conn of wpConnections) {
                if (conn.uuid === myId && conn.isBidirectional) {
                    if (!connected.includes(wp) && wp.target) {
                        connected.push(wp);
                    }
                }
            }
        }
        return connected;
    },

    getNearestWaypoint: function(position, excludeWaypoint, groupName) {
        let nearest = null;
        let minDistance = Infinity;
        
        let candidates = waypointsMap.values();
        
        if (groupName && waypointsGroupsMap.has(groupName)) {
            candidates = waypointsGroupsMap.get(groupName);
        }

        for (const wp of candidates) {
            if (wp === excludeWaypoint || !wp.target) continue;
            wp.target.getWorldPosition(wpPosA);
            const dist = Math.hypot(wpPosA.x - position.x, wpPosA.z - position.z);
            if (dist < minDistance) {
                minDistance = dist;
                nearest = wp;
            }
        }
        return nearest;
    },

    getWaypointsByGroup: function(groupName) {
        return waypointsGroupsMap.get(groupName) || [];
    },

    getAllWaypoints: function() {
        return Array.from(waypointsMap.values());
    },

    getWaypointById: function(id) {
        return waypointsMap.get(id);
    }
};

// ============================================================
// WAYPOINT EDITOR VIZ — только в редакторе, только для визуала
// Хранит минимальные данные: target + connections для стрелок
// ============================================================

const editorWaypointsMap = new Map(); // uuid → { target, attributes, notifyChanged }
let editorArrows = [];
let sceneHelpers = null;
let editorRef = null;
let editorUiPanel = null;
let lastSelectedIds = '';
const arrowColorUni = 0x00aaff;
const arrowColorBi  = 0x00ff7f;

// ← Настройте положение панели (отступы/позиция на экране)
const UI_PANEL_POSITION = 'bottom:80px; left:50%; transform:translateX(-50%)';

// Стиль панели редактора
const UI_PANEL_STYLE = [
    `position:fixed; ${UI_PANEL_POSITION};`,
    'background:rgba(20,20,20,0.93); border:1px solid rgba(255,255,255,0.12);',
    'border-radius:8px; padding:8px 12px; color:#fff;',
    'font-family:sans-serif; font-size:12px; z-index:9999;',
    'display:flex; gap:8px; align-items:center; pointer-events:all;',
].join(' ');

// Цветовая палитра для групп
const GROUP_COLORS = [
    0xff6b6b, 0xffd93d, 0x6bcb77, 0xff9a3c,
    0xc77dff, 0x4d96ff, 0x00d4aa, 0xff6eb4,
];
function getGroupColor(group) {
    if (!group) return 0xffffff;
    let hash = 0;
    for (let i = 0; i < group.length; i++) hash = (hash * 31 + group.charCodeAt(i)) | 0;
    return GROUP_COLORS[Math.abs(hash) % GROUP_COLORS.length];
}

const editorNodeHelpers = new Map(); // uuid → { mesh, geometry, material }

const editorViz = {
    // notifyChanged — callback из waypoint.js, вызывает onEditorAttributesUpdated на том скрипте
    registerWaypoint: function(uuid, target, attributes, notifyChanged) {
        editorWaypointsMap.set(uuid, { target, attributes, notifyChanged });
        createNodeHelper(uuid, target, attributes);
        drawArrows();
    },
    updateWaypoint: function(uuid, target, attributes) {
        const entry = editorWaypointsMap.get(uuid);
        if (entry) {
            editorWaypointsMap.set(uuid, { target, attributes, notifyChanged: entry.notifyChanged });
            updateNodeHelper(uuid, target, attributes);
            drawArrows();
        }
    },
    unregisterWaypoint: function(uuid) {
        editorWaypointsMap.delete(uuid);
        disposeNodeHelper(uuid);
        drawArrows();
    },
};

const _upVec = new THREE.Vector3(0, 1, 0);

function updateOrAddArrow(index, dir, pos, dist, color) {
    if (!sceneHelpers) return;
    
    const headLength = 2.0;
    const headWidth = 0.5;
    const lineThickness = 0.15;
    
    let arrow;
    if (index < editorArrows.length && editorArrows[index].isGroup) {
        arrow = editorArrows[index];
    } else {
        arrow = new THREE.Group();
        
        const bodyGeo = new THREE.CylinderGeometry(lineThickness, lineThickness, 1, 8);
        bodyGeo.translate(0, 0.5, 0);
        const bodyMat = new THREE.MeshBasicMaterial({ depthTest: false, transparent: false, opacity: 0.8 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        arrow.add(body);
        
        const headGeo = new THREE.ConeGeometry(headWidth, headLength, 8);
        headGeo.translate(0, headLength / 2, 0);
        const headMat = new THREE.MeshBasicMaterial({ depthTest: false, transparent: false, opacity: 0.8 });
        const head = new THREE.Mesh(headGeo, headMat);
        arrow.add(head);
        
        if (index < editorArrows.length) {
            const oldArrow = editorArrows[index];
            disposeArrow(oldArrow);
            editorArrows[index] = arrow;
        } else {
            editorArrows.push(arrow);
        }
    }
    
    arrow.position.copy(pos);
    arrow.quaternion.setFromUnitVectors(_upVec, dir);
    
    // Безопасное получение детей (учитываем, что группа могла быть изменена)
    const body = arrow.children.find(c => c.geometry instanceof THREE.CylinderGeometry) || arrow.children[0];
    const head = arrow.children.find(c => c.geometry instanceof THREE.ConeGeometry) || arrow.children[1];
    
    if (body && body.material) body.material.color.setHex(color);
    if (head && head.material) head.material.color.setHex(color);
    
    const bodyLength = Math.max(0.01, dist - headLength);
    if (body) body.scale.set(1, bodyLength, 1);
    if (head) head.position.set(0, bodyLength, 0);
    
    if (!arrow.parent) {
        sceneHelpers.add(arrow);
    }
}

function drawArrows() {
    if (!sceneHelpers) return;
    
    // Если визуал линий отключен через настройки скрипта, удаляем все стрелки
    if (script.attributes.showLines === false) {
        while (editorArrows.length > 0) {
            disposeArrow(editorArrows.pop());
        }
        return;
    }
    
    const posA = new THREE.Vector3();
    const posB = new THREE.Vector3();
    
    let arrowIndex = 0;
    
    for (const wp of editorWaypointsMap.values()) {
        if (!wp.target) continue;
        wp.target.getWorldPosition(posA);
        const connections = wp.attributes?.connections || [];
        
        for (const conn of connections) {
            const targetWp = editorWaypointsMap.get(conn.uuid);
            if (!targetWp || !targetWp.target) continue;
            targetWp.target.getWorldPosition(posB);
            
            const dir = new THREE.Vector3().subVectors(posB, posA);
            const dist = dir.length();
            if (dist < 0.1) continue;
            dir.normalize();
            
            // Если не bidirecional, немного смещаем стрелку вверх чтобы визуально не сливались если есть встречная
            const yOffset = conn.isBidirectional ? 0 : 0.2;
            posA.y += yOffset;
            posB.y += yOffset;

            // Берем цвет группы, если он есть, иначе дефолтные цвета стрелок
            let color = conn.isBidirectional ? arrowColorBi : arrowColorUni;
            if (wp.attributes?.group) {
                color = getGroupColor(wp.attributes.group);
            }
            
            updateOrAddArrow(arrowIndex++, dir, posA, dist, color);
            
            if (conn.isBidirectional) {
                const dirRev = new THREE.Vector3().subVectors(posA, posB);
                dirRev.normalize();
                
                let colorRev = color;
                if (targetWp.attributes?.group) {
                    colorRev = getGroupColor(targetWp.attributes.group);
                }
                
                updateOrAddArrow(arrowIndex++, dirRev, posB, dist, colorRev);
            }
        }
    }
    
    // Очищаем неиспользуемые стрелки
    while (editorArrows.length > arrowIndex) {
        disposeArrow(editorArrows.pop());
    }
}

function disposeArrow(arrow) {
    if (arrow.parent) arrow.parent.remove(arrow);
    if (arrow.line && arrow.line.geometry) { arrow.line.geometry.dispose(); arrow.line.geometry = null; }
    if (arrow.line && arrow.line.material) { arrow.line.material.dispose(); arrow.line.material = null; }
    if (arrow.cone && arrow.cone.geometry) { arrow.cone.geometry.dispose(); arrow.cone.geometry = null; }
    if (arrow.cone && arrow.cone.material) { arrow.cone.material.dispose(); arrow.cone.material = null; }
    
    if (arrow.isGroup) {
        arrow.children.forEach(child => {
            if (child.geometry) { child.geometry.dispose(); child.geometry = null; }
            if (child.material) { child.material.dispose(); child.material = null; }
        });
        arrow.clear(); // Удаляем всех детей из группы
    }
}

function createNodeHelper(uuid, target, attributes) {
    if (script.attributes.showNodes === false) return;
    const color = getGroupColor(attributes?.group || '');
    const geometry = new THREE.SphereGeometry(0.25, 8, 6);
    const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75, depthTest: false });
    const mesh = new THREE.Mesh(geometry, material);
    if (target) { const p = new THREE.Vector3(); target.getWorldPosition(p); mesh.position.copy(p); }
    if (sceneHelpers) sceneHelpers.add(mesh);
    editorNodeHelpers.set(uuid, { mesh, geometry, material });
}

function updateNodeHelper(uuid, target, attributes) {
    const helper = editorNodeHelpers.get(uuid);
    if (!helper) return;
    if (target) { const p = new THREE.Vector3(); target.getWorldPosition(p); helper.mesh.position.copy(p); }
    helper.material.color.setHex(getGroupColor(attributes?.group || ''));
}

function disposeNodeHelper(uuid) {
    const helper = editorNodeHelpers.get(uuid);
    if (!helper) return;
    if (helper.mesh.parent) helper.mesh.parent.remove(helper.mesh);
    helper.geometry.dispose();
    helper.material.dispose();
    editorNodeHelpers.delete(uuid);
}

// ============================================================
// WAYPOINT UNDO / REDO COMMANDS
// ============================================================

function getWaypointsSnapshot() {
    const snap = {};
    for (const [uuid, wp] of editorWaypointsMap) {
        snap[uuid] = {
            group: wp.attributes?.group || '',
            connections: wp.attributes?.connections ? JSON.parse(JSON.stringify(wp.attributes.connections)) : []
        };
    }
    return snap;
}

class WaypointActionCommand {
    constructor(name, before, after) {
        this.type = "WaypointActionCommand";
        this.name = name;
        this.id = -1;
        this.inMemory = true;
        this.updatable = false;
        this.before = before;
        this.after = after;
    }
    execute() {
        this.apply(this.after);
        return { status: "success", message: this.name };
    }
    undo() {
        this.apply(this.before);
        return { status: "success", message: "Undo: " + this.name };
    }
    redo() {
        return this.execute();
    }
    apply(snap) {
        for (const [uuid, state] of Object.entries(snap)) {
            const wp = editorWaypointsMap.get(uuid);
            if (wp) {
                wp.attributes.group = state.group;
                wp.attributes.connections = JSON.parse(JSON.stringify(state.connections));
                wp.notifyChanged?.();
                updateNodeHelper(uuid, wp.target, wp.attributes); // color updates
            }
        }
        drawArrows();
        updateEditorUI();
    }
    toJSON() { return { type: this.type, id: this.id, name: this.name }; }
    fromJSON(json) { this.inMemory = true; this.id = json.id; this.name = json.name; }
}
if (typeof window !== 'undefined') window.WaypointActionCommand = WaypointActionCommand;

function commitWaypointAction(actionName, actionFn) {
    const before = getWaypointsSnapshot();
    actionFn();
    const after = getWaypointsSnapshot();
    if (editorRef && typeof editorRef.execute === 'function') {
        const cmd = new WaypointActionCommand(actionName, before, after);
        editorRef.execute(cmd); // executes and adds to history
    } else {
        // Fallback for missing editor
        drawArrows();
        updateEditorUI();
    }
}

// ============================================================
// WAYPOINT EDITOR UI — панель управления соединениями
// ============================================================

function getSelectedWaypoints() {
    if (!editorRef) return [];
    const selected = editorRef.selected;
    if (!selected) return [];
    const objects = Array.isArray(selected) ? selected : [selected];
    return objects
        .filter(obj => editorWaypointsMap.has(obj.uuid))
        .map(obj => ({ uuid: obj.uuid, ...editorWaypointsMap.get(obj.uuid) }));
}

function connectWaypoints(uuidA, uuidB, bidirectional) {
    const wpA = editorWaypointsMap.get(uuidA);
    if (!wpA) return;
    if (!Array.isArray(wpA.attributes.connections)) wpA.attributes.connections = [];
    wpA.attributes.connections = wpA.attributes.connections.filter(c => c.uuid !== uuidB);
    wpA.attributes.connections.push({ uuid: uuidB, isBidirectional: bidirectional });
    wpA.notifyChanged?.();
}

function deleteConnectionsFrom(uuid) {
    const wp = editorWaypointsMap.get(uuid);
    if (!wp) return;
    wp.attributes.connections = [];
    for (const [otherUuid, otherWp] of editorWaypointsMap) {
        if (otherUuid === uuid || !Array.isArray(otherWp.attributes.connections)) continue;
        const before = otherWp.attributes.connections.length;
        otherWp.attributes.connections = otherWp.attributes.connections.filter(c => c.uuid !== uuid);
        if (otherWp.attributes.connections.length !== before) otherWp.notifyChanged?.();
    }
    wp.notifyChanged?.();
}

function chainWaypoints(uuids, bidirectional) {
    for (let i = 0; i < uuids.length - 1; i++) {
        connectWaypoints(uuids[i], uuids[i + 1], bidirectional);
    }
}

function setGroupForSelected(groupName) {
    for (const wp of getSelectedWaypoints()) {
        wp.attributes.group = groupName;
        updateNodeHelper(wp.uuid, wp.target, wp.attributes);
        wp.notifyChanged?.();
    }
}

function exportWaypointsToJSON() {
    const data = {
        version: 1,
        waypoints: {}
    };
    
    for (const [uuid, wp] of editorWaypointsMap) {
        data.waypoints[uuid] = {
            group: wp.attributes?.group || '',
            connections: wp.attributes?.connections || []
        };
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `waypoints_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function importWaypointsFromJSON(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (!data.waypoints) throw new Error('Invalid format: missing waypoints object');
            
            commitWaypointAction('Import Waypoints JSON', () => {
                let updatedCount = 0;
                for (const [uuid, backupWp] of Object.entries(data.waypoints)) {
                    const wp = editorWaypointsMap.get(uuid);
                    if (wp) {
                        wp.attributes.group = backupWp.group || '';
                        wp.attributes.connections = backupWp.connections || [];
                        wp.notifyChanged?.();
                        updatedCount++;
                    }
                }
            });
            alert('Imported successfully.');
        } catch (err) {
            console.error(err);
            alert('Failed to parse waypoints JSON');
        }
    };
    reader.readAsText(file);
}

function makeBtn(parent, label, rgb) {
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.style.cssText = `
        background: rgba(${rgb}, 0.15);
        border: 1px solid rgba(${rgb}, 0.5);
        color: #fff; border-radius: 4px;
        padding: 4px 10px; cursor: pointer;
        font-size: 11px; white-space: nowrap;
    `;
    btn.onmouseenter = () => { btn.style.background = `rgba(${rgb}, 0.35)`; };
    btn.onmouseleave = () => { btn.style.background = `rgba(${rgb}, 0.15)`; };
    parent.appendChild(btn);
    return btn;
}

function createEditorUI() {
    destroyEditorUI(); // защита от дублей при повторном onЕдиторАддед
    const panel = document.createElement('div');
    panel.dataset.waypointPanel = 'true';
    panel.style.cssText = UI_PANEL_STYLE;

    const label = document.createElement('span');
    label.textContent = 'Waypoints:';
    label.style.cssText = 'color: #888; margin-right: 2px;';
    panel.appendChild(label);

    const btnConnectBi  = makeBtn(panel, '↔ Bidirectional', '0,255,127');
    const btnConnectOne = makeBtn(panel, '→ One-Way',        '0,170,255');
    const btnDeleteSel  = makeBtn(panel, 'Delete',       '255,100,80');

    // Разделитель для кнопок экспорта/импорта
    const ioSep = document.createElement('div');
    ioSep.style.cssText = 'width:1px; height:20px; background:rgba(255,255,255,0.15); margin:0 2px;';
    panel.appendChild(ioSep);

    const btnExport = makeBtn(panel, 'Export', '150,150,150');
    btnExport.onclick = () => exportWaypointsToJSON();

    const btnImport = makeBtn(panel, 'Import', '150,150,150');
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.json';
    fileInput.style.display = 'none';
    fileInput.onchange = (e) => {
        if (e.target.files.length > 0) {
            importWaypointsFromJSON(e.target.files[0]);
            fileInput.value = ''; // сброс чтобы можно было загрузить тот же файл еще раз
        }
    };
    panel.appendChild(fileInput);
    btnImport.onclick = () => fileInput.click();

    btnConnectBi.style.display  = 'none';
    btnConnectOne.style.display = 'none';
    btnDeleteSel.style.display  = 'none';

    btnConnectBi.onclick = () => {
        const sel = getSelectedWaypoints();
        if (sel.length < 2) return;
        commitWaypointAction('Connect Waypoints Bi', () => {
            chainWaypoints(sel.map(w => w.uuid), true);
        });
    };

    btnConnectOne.onclick = () => {
        const sel = getSelectedWaypoints();
        if (sel.length < 2) return;
        commitWaypointAction('Connect Waypoints One-Way', () => {
            chainWaypoints(sel.map(w => w.uuid), false);
        });
    };

    btnDeleteSel.onclick = () => {
        commitWaypointAction('Delete Waypoints Connections', () => {
            for (const wp of getSelectedWaypoints()) deleteConnectionsFrom(wp.uuid);
        });
    };

    // Разделитель + дропдаун выбора группы + кнопка удаления с подтверждением
    const delSep = document.createElement('div');
    delSep.style.cssText = 'width:1px; height:20px; background:rgba(255,255,255,0.15); margin:0 2px;';
    panel.appendChild(delSep);

    const deleteGroupSelect = document.createElement('select');
    deleteGroupSelect.style.cssText = [
        'background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.2);',
        'color:#fff; border-radius:4px; padding:3px 6px; font-size:11px; cursor:pointer; outline:none;',
    ].join(' ');
    panel.appendChild(deleteGroupSelect);

    const btnDeleteGroup = makeBtn(panel, 'Delete Group Connections', '180,40,40');
    btnDeleteGroup.onclick = () => {
        const group = deleteGroupSelect.value;
        const lbl = group === '__all__'
            ? 'ALL waypoints'
            : group === '__nogroup__' ? 'waypoints with no group' : `group "${group}"`;
        if (!confirm(`Clear all connections for ${lbl}?`)) return;
        commitWaypointAction(`Delete ${lbl} Connections`, () => {
            for (const [uuid, wp] of editorWaypointsMap) {
                const g = wp.attributes?.group || '';
                if (group === '__all__' || (group === '__nogroup__' && g === '') || g === group) {
                    deleteConnectionsFrom(uuid);
                }
            }
        });
    };

    // Поле изменения группы
    const groupSep = document.createElement('div');
    groupSep.style.cssText = 'width:1px; height:20px; background:rgba(255,255,255,0.15); margin:0 2px; display:none;';
    panel.appendChild(groupSep);

    const groupLabel = document.createElement('span');
    groupLabel.textContent = 'Group:';
    groupLabel.style.cssText = 'color:#888; font-size:11px; display:none;';
    panel.appendChild(groupLabel);

    const groupInput = document.createElement('input');
    groupInput.type = 'text';
    groupInput.placeholder = 'group name';
    groupInput.style.cssText = 'background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.2); color:#fff; border-radius:4px; padding:3px 7px; font-size:11px; width:90px; outline:none; display:none;';
    groupInput.addEventListener('input', () => {
        const btns = editorUiPanel?._btns;
        if (btns) btns.groupApplyBtn.style.display = groupInput.value !== btns.groupOriginalValue ? '' : 'none';
    });
    groupInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const btns = editorUiPanel?._btns;
            const newGroup = groupInput.value.trim();
            commitWaypointAction('Set Waypoints Group', () => {
                setGroupForSelected(newGroup);
            });
            if (btns) { btns.groupOriginalValue = newGroup; btns.groupApplyBtn.style.display = 'none'; }
            groupInput.blur();
        }
        e.stopPropagation();
    });
    panel.appendChild(groupInput);

    const groupApplyBtn = makeBtn(panel, 'Apply', '255,200,50');
    groupApplyBtn.style.display = 'none';
    groupApplyBtn.onclick = () => {
        const btns = editorUiPanel?._btns;
        const newGroup = groupInput.value.trim();
        commitWaypointAction('Set Waypoints Group', () => {
            setGroupForSelected(newGroup);
        });
        if (btns) { btns.groupOriginalValue = newGroup; }
        groupApplyBtn.style.display = 'none';
    };

    document.body.appendChild(panel);
    editorUiPanel = panel;
    editorUiPanel.style.display = script.attributes.showUI !== false ? 'flex' : 'none';
    editorUiPanel._btns = { btnConnectBi, btnConnectOne, btnDeleteSel, deleteGroupSelect, groupSep, groupLabel, groupInput, groupApplyBtn, groupOriginalValue: '' };
}

function destroyEditorUI() {
    // Ищем панель по data-атрибуту — работает даже если ссылка editorUiPanel потеряна
    document.querySelectorAll('[data-waypoint-panel]').forEach(el => el.remove());
    editorUiPanel = null;
}

function updateEditorUI() {
    if (!editorUiPanel) return;
    const sel = getSelectedWaypoints();
    const btns = editorUiPanel._btns;
    const { btnConnectBi, btnConnectOne, btnDeleteSel, deleteGroupSelect, groupSep, groupLabel, groupInput, groupApplyBtn } = btns;
    const show = (el, v) => { el.style.display = v ? '' : 'none'; };

    // Обновляем список групп в дропдауне удаления
    const groupSet = ['__all__'];
    for (const wp of editorWaypointsMap.values()) {
        const g = wp.attributes?.group || '';
        const key = g === '' ? '__nogroup__' : g;
        if (!groupSet.includes(key)) groupSet.push(key);
    }
    const prevVal = deleteGroupSelect.value;
    deleteGroupSelect.innerHTML = '';
    for (const g of groupSet) {
        const opt = document.createElement('option');
        opt.value = g;
        opt.textContent = g === '__all__' ? 'All' : g === '__nogroup__' ? '(no group)' : g;
        deleteGroupSelect.appendChild(opt);
    }
    if (groupSet.includes(prevVal)) deleteGroupSelect.value = prevVal;
    show(btnConnectBi,  sel.length >= 2);
    show(btnConnectOne, sel.length >= 2);
    show(btnDeleteSel,  sel.length > 0);
    const hasSel = sel.length > 0;
    show(groupSep,   hasSel);
    show(groupLabel, hasSel);
    show(groupInput, hasSel);
    groupApplyBtn.style.display = 'none'; // сбрасываем при смене выделения
    if (hasSel) {
        const groups = sel.map(wp => wp.attributes?.group || '');
        const allSame = groups.every(g => g === groups[0]);
        const val = allSame ? groups[0] : '';
        groupInput.value = val;
        groupInput.placeholder = allSame ? 'group name' : '...';
        btns.groupOriginalValue = val;
    }
}

// ============================================================
// LIFECYCLE
// ============================================================

script.onStart = function() {
    script.erth.store.set('WaypointSystem', wpSystem);
};

script.onStop = function() {
    if (script.erth.store.has('WaypointSystem')) {
        script.erth.store.delete('WaypointSystem');
    }
};

script.onEditorAdded = function(editor) {
    editorRef = editor;
    sceneHelpers = editor.sceneHelpers;
    script.erth.store.set('WaypointEditorViz', editorViz);
    createEditorUI();
};

script.onEditorUpdate = function() {
    const sel = editorRef?.selected;
    const ids = !sel ? '' : Array.isArray(sel) ? sel.map(o => o.uuid).join(',') : sel.uuid;
    if (ids !== lastSelectedIds) {
        lastSelectedIds = ids;
        updateEditorUI();
    }
};

script.onEditorAttributesUpdated = function() {
    if (editorUiPanel) {
        editorUiPanel.style.display = script.attributes.showUI === false ? 'none' : 'flex';
    }
    
    // Обновляем визуал стрелок при изменении showLines
    drawArrows();
    
    // Обновляем визуал точек (создаем или удаляем физически из памяти)
    if (script.attributes.showNodes === false) {
        for (const uuid of [...editorNodeHelpers.keys()]) {
            disposeNodeHelper(uuid);
        }
    } else {
        // Восстанавливаем точки, если они были удалены
        for (const [uuid, wp] of editorWaypointsMap.entries()) {
            if (!editorNodeHelpers.has(uuid)) {
                createNodeHelper(uuid, wp.target, wp.attributes);
            } else {
                updateNodeHelper(uuid, wp.target, wp.attributes);
            }
        }
    }
};

script.onEditorDispose = function() {
    script.erth.store.delete('WaypointEditorViz');
    destroyEditorUI();
    editorRef = null;
    lastSelectedIds = '';
    for (const arrow of editorArrows) disposeArrow(arrow);
    editorArrows = [];
    for (const uuid of [...editorNodeHelpers.keys()]) disposeNodeHelper(uuid);
    editorNodeHelpers.clear();
    editorWaypointsMap.clear();
    sceneHelpers = null;
};
