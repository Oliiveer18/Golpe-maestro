// En los chips de Apple, subir una textura con el dibujado ya empezado obliga a cortar la pasada (y a resolver el
// suavizado de bordes) y reanudarla. Aqui los huesos de cada personaje se suben al calcularlos, antes de dibujar nada.
import * as THREE from 'three';
export function preUploadBones(R){const P=THREE.Skeleton.prototype,up=P.update;
 P.update=function(){up.call(this);if(!this.boneTexture)this.computeBoneTexture();R.initTexture(this.boneTexture)}}
