// Puente entre el motor de Costa Muerta (three 0.160 + soldado con huesos) y el juego (scripts globales)
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {createSoldier} from './soldier.js';
import {preUploadBones} from './boneup.js';
window.THREE=Object.assign({},T);
window.GM_LIB={createSoldier,RoomEnvironment,preUploadBones};
