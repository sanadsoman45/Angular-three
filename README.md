<img width="1907" height="822" alt="image" src="https://github.com/user-attachments/assets/f773333a-4960-49b4-be42-6548c262d1e5" /># Construction Site 3D Viewer

A simple 3D construction site visualization built with Angular and Three.js.

The application renders construction equipment such as bulldozers and cranes in an interactive 3D environment. Users can navigate the scene, select machines, and focus the camera on individual equipment through the sidebar.

## Features

* Interactive 3D scene using Three.js
* Orbit camera controls

  * Rotate
  * Pan
  * Zoom
* GLTF/GLB model loading
* Machine selection through:

  * Sidebar
  * Direct click in 3D scene
* Camera focus on selected equipment
* Construction site environment

  * Ground plane
  * Grid helper
  * Lighting setup
* Responsive viewer

## Technologies Used

* Angular
* TypeScript
* Three.js
* GLTFLoader
* OrbitControls

## Project Structure

```text
src/
├── app/
│   ├── construction-viewer/
│   │   ├── construction-viewer.ts
│   │   ├── construction-viewer.html
│   │   └── construction-viewer.css
│
├── assets/
│   └── models/
│       ├── Bulldozer.glb
│       └── crane-lift.glb
```

## Controls

| Action         | Control            |
| -------------- | ------------------ |
| Rotate Scene   | Left Mouse Drag    |
| Pan Camera     | Right Mouse Drag   |
| Zoom           | Mouse Wheel        |
| Select Machine | Click Machine      |
| Focus Machine  | Click Machine Card |

## Screenshots

### Main Viewer

<img width="1907" height="822" alt="image" src="https://github.com/user-attachments/assets/c4c4acad-2b47-4880-a951-327024ba279b" />


### Focused Equipment View

<img width="1918" height="848" alt="image" src="https://github.com/user-attachments/assets/24d73324-a8f0-4c56-8788-7e1f2d4b4a3f" />


## Getting Started

Install dependencies:

```bash
npm install
```

Run the application:

```bash
ng serve
```

Open:

```text
http://localhost:4200
```

## Future Enhancements

* Equipment status indicators
* Real-time machine telemetry
* Animated machinery
* Construction progress visualization
* Digital twin integration
* Mini-map navigation
* Measurement tools
* Model metadata panel

## Learning Objectives

This project was created to explore:

* Three.js fundamentals
* Angular integration with WebGL
* Camera controls and scene navigation
* GLTF model loading
* Raycasting and object selection
* Digital Twin visualization concepts

## Author
Sanad Soman

Created as a Three.js and Angular learning project.
