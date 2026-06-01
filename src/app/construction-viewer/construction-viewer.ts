import {
  AfterViewInit, Component, ElementRef,
  ViewChild, NgZone, OnDestroy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface MachineEntry {
  sceneId: string;
  name: string;
  model: string;
  type: 'bulldozer' | 'crane';
  status: 'active' | 'idle' | 'offline';
  position: { x: number; y: number; z: number };
  sceneObject?: THREE.Object3D;
}

@Component({
  selector: 'app-construction-viewer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './construction-viewer.html',
  styleUrl: './construction-viewer.css',
})
export class ConstructionViewer implements AfterViewInit, OnDestroy {

  @ViewChild('rendererContainer') canvasContainer!: ElementRef;

  selectedMachine = '';

  machines: MachineEntry[] = [
    {
      sceneId: 'bulldozer',
      name: 'Bulldozer HD',
      model: 'CAT D6T-XL',
      type: 'bulldozer',
      status: 'active',
      position: { x: 0, y: 0, z: 0 },
    },
    {
      sceneId: 'crane_lift',
      name: 'Crane Lift',
      model: 'LIEBHERR LTM-01',
      type: 'crane',
      status: 'idle',
      position: { x: 10, y: 0, z: 5 },
    },
  ];

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private loader = new GLTFLoader();
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private animId = 0;

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit() {
    this.initScene();
    this.addGround();
    this.addLights();
    this.setupControls();
    this.loadModels();
    this.setupRaycaster();
    this.ngZone.runOutsideAngular(() => this.animate());
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.animId);
    this.renderer?.dispose();
  }

  private initScene() {
    this.scene = new THREE.Scene();

    // Sky gradient sphere
    const skyGeo = new THREE.SphereGeometry(400, 32, 32);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: {
        topColor: { value: new THREE.Color(0x1a6ebd) },
        bottomColor: { value: new THREE.Color(0x87ceeb) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vWorldPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        void main() {
          float h = normalize(vWorldPos).y;
          gl_FragColor = vec4(mix(bottomColor, topColor, max(h, 0.0)), 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    this.scene.fog = new THREE.Fog(0x87ceeb, 80, 160);

    const el = this.canvasContainer.nativeElement;
    this.camera = new THREE.PerspectiveCamera(
      55, el.clientWidth / el.clientHeight, 0.1, 500
    );
    this.camera.position.set(18, 14, 18);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(el.clientWidth, el.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(this.renderer.domElement);

    window.addEventListener('resize', () => {
      this.camera.aspect = el.clientWidth / el.clientHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(el.clientWidth, el.clientHeight);
    });
  }

  private addGround() {
    // Brown dirt base
    const dirt = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({
        color: 0x5c3d1e,
        roughness: 1,
        metalness: 0,
      })
    );
    dirt.rotation.x = -Math.PI / 2;
    dirt.position.y = -0.02;
    dirt.receiveShadow = true;
    this.scene.add(dirt);

    // Grass layer
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshStandardMaterial({
        color: 0x4a7c3f,
        roughness: 0.9,
        metalness: 0,
      })
    );
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.01;
    grass.receiveShadow = true;
    this.scene.add(grass);

    // Dirt patch under machines
    const dirtPatch = new THREE.Mesh(
      new THREE.CircleGeometry(18, 48),
      new THREE.MeshStandardMaterial({
        color: 0x7a5230,
        roughness: 1,
        metalness: 0,
      })
    );
    dirtPatch.rotation.x = -Math.PI / 2;
    dirtPatch.position.set(5, 0.005, 2);
    dirtPatch.receiveShadow = true;
    this.scene.add(dirtPatch);

    // Subtle grid over dirt patch
    const grid = new THREE.GridHelper(36, 18, 0x8b6340, 0x6b4c2a);
    grid.position.set(5, 0.01, 2);
    this.scene.add(grid);
  }

  private addLights() {
    this.scene.add(new THREE.AmbientLight(0xc8d8f0, 1.0));

    const sun = new THREE.DirectionalLight(0xfff5c0, 4);
    sun.position.set(80, 120, 60);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 300;
    sun.shadow.camera.left = -50;
    sun.shadow.camera.right = 50;
    sun.shadow.camera.top = 50;
    sun.shadow.camera.bottom = -50;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0x8ab0d0, 0.6);
    fill.position.set(-20, 15, -10);
    this.scene.add(fill);

    // Sun disc
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(4, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfffbe6 })
    );
    sunMesh.position.set(80, 120, 60);
    this.scene.add(sunMesh);

    // Sun glow halo
    const glowMesh = new THREE.Mesh(
      new THREE.SphereGeometry(6, 16, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffeeaa,
        transparent: true,
        opacity: 0.25,
      })
    );
    glowMesh.position.copy(sunMesh.position);
    this.scene.add(glowMesh);
  }

  private setupControls() {
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2.1;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 80;
    this.controls.target.set(5, 0, 2);
  }

  private normalizeScale(obj: THREE.Object3D, targetSize = 8) {
    const box = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const scale = targetSize / maxDim;
    obj.scale.setScalar(scale);
  }

  private groundObject(obj: THREE.Object3D) {
    const box = new THREE.Box3().setFromObject(obj);
    obj.position.y -= box.min.y;
  }

  private loadModels() {
    this.loader.load('assets/models/Bulldozer.glb', (gltf) => {
      const m = gltf.scene;
      m.name = 'bulldozer';
      m.traverse(c => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      this.normalizeScale(m, 8);
      this.groundObject(m);
      this.scene.add(m);
      const entry = this.machines.find(x => x.sceneId === 'bulldozer');
      if (entry) entry.sceneObject = m;
    });

    this.loader.load('assets/models/crane-lift.glb', (gltf) => {
      const m = gltf.scene;
      m.name = 'crane_lift';
      m.traverse(c => {
        if ((c as THREE.Mesh).isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      this.normalizeScale(m, 12);
      this.groundObject(m);
      m.position.x = 10;
      m.position.z = 5;
      this.scene.add(m);
      const entry = this.machines.find(x => x.sceneId === 'crane_lift');
      if (entry) entry.sceneObject = m;
    }, undefined, (err) => console.error('Crane load error:', err));
  }

  focusMachine(m: MachineEntry) {
    this.selectedMachine = m.sceneId;
    const target = new THREE.Vector3(m.position.x, 0, m.position.z);
    this.controls.target.copy(target);
  }

  private setupRaycaster() {
    const el = this.canvasContainer.nativeElement;
    el.addEventListener('click', (event: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const hits = this.raycaster.intersectObjects(this.scene.children, true);

      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj.parent && obj.parent !== this.scene) obj = obj.parent;
        this.ngZone.run(() => {
          this.selectedMachine = obj.name;
        });
      }
    });
  }

  private animate = () => {
    this.animId = requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}