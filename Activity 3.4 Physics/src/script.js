import * as THREE from 'three'
import * as dat from 'lil-gui'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

/**
 * Debug
 */
const gui = new dat.GUI()
const debugObject = {}

/**
 * Base
 */
// Canvas
const canvas = document.querySelector('canvas.webgl')

// Scene
const scene = new THREE.Scene()

/**
 * Loaders
 */
// Texture loader
const textureLoader = new THREE.TextureLoader()

// GLTF Loader only (no Draco)
const gltfLoader = new GLTFLoader()

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8) // Increased intensity
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0) // Increased intensity
directionalLight.position.set(2, 5, 3)
directionalLight.castShadow = true
directionalLight.shadow.mapSize.set(1024, 1024)
scene.add(directionalLight)

/**
 * Floor
 */
const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshStandardMaterial({
        color: 0x444444,
        metalness: 0.3,
        roughness: 0.4
    })
)
floor.rotation.x = -Math.PI * 0.5
floor.receiveShadow = true
scene.add(floor)

/**
 * Create a default visible object
 */
const createDefaultObject = () => {
    const geometry = new THREE.BoxGeometry(1, 1, 1)
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x00ff00,
        metalness: 0.3,
        roughness: 0.4
    })
    const cube = new THREE.Mesh(geometry, material)
    cube.position.set(0, 0.5, 0)
    cube.castShadow = true
    scene.add(cube)
    return cube
}

// Create a default object immediately
let defaultCube = createDefaultObject()

/**
 * Models Management
 */
let currentModel = null
let mixer = null

// Function to clear current model
const clearCurrentModel = () => {
    if (currentModel) {
        scene.remove(currentModel)
        currentModel = null
    }
    if (mixer) {
        mixer.stopAllAction()
        mixer = null
    }
    // Recreate default cube if nothing is visible
    if (scene.children.filter(child => child instanceof THREE.Mesh).length <= 2) { // floor and maybe lights
        defaultCube = createDefaultObject()
    }
}

// Modified load functions with better error handling
const loadDuck = () => {
    clearCurrentModel()
    if (defaultCube) scene.remove(defaultCube)
    
    gltfLoader.load(
        '/models/Duck/glTF/Duck.gltf',
        (gltf) => {
            console.log('Duck model loaded:', gltf)
            currentModel = gltf.scene
            scene.add(currentModel)
            currentModel.position.set(0, 0.5, 0)
            currentModel.scale.set(2, 2, 2)
        },
        (progress) => {
            console.log('Loading progress:', progress)
        },
        (error) => {
            console.error('Error loading duck:', error)
            // Create a fallback object
            const fallback = new THREE.Mesh(
                new THREE.SphereGeometry(0.5, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0xff0000 })
            )
            fallback.position.set(0, 0.5, 0)
            scene.add(fallback)
            currentModel = fallback
        }
    )
}

// Simplified version for other model loads
const loadModel = (path, name) => {
    clearCurrentModel()
    if (defaultCube) scene.remove(defaultCube)
    
    gltfLoader.load(
        path,
        (gltf) => {
            console.log(`${name} model loaded:`, gltf)
            currentModel = gltf.scene
            scene.add(currentModel)
            currentModel.position.set(0, 1, 0)
            
            if (name === 'Fox') {
                currentModel.scale.set(0.025, 0.025, 0.025)
                // Animation setup would go here
            } else {
                currentModel.scale.set(1, 1, 1)
            }
        },
        undefined,
        (error) => {
            console.error(`Error loading ${name}:`, error)
            // Create fallback object
            const geometry = name === 'Fox' ? 
                new THREE.ConeGeometry(0.5, 1, 8) : 
                new THREE.BoxGeometry(1, 1, 1)
            
            const fallback = new THREE.Mesh(
                geometry,
                new THREE.MeshStandardMaterial({ 
                    color: Math.random() * 0xffffff 
                })
            )
            fallback.position.set(0, 1, 0)
            scene.add(fallback)
            currentModel = fallback
        }
    )
}

/**
 * GUI Controls
 */
debugObject.loadDuck = () => loadModel('/models/Duck/glTF/Duck.gltf', 'Duck')
debugObject.loadDuckBinary = () => loadModel('/models/Duck/glTF-Binary/Duck.glb', 'Duck Binary')
debugObject.loadDuckEmbedded = () => loadModel('/models/Duck/glTF-Embedded/Duck.gltf', 'Duck Embedded')
debugObject.loadFlightHelmet = () => loadModel('/models/FlightHelmet/glTF/FlightHelmet.gltf', 'Flight Helmet')
debugObject.loadFox = () => loadModel('/models/Fox/glTF/Fox.gltf', 'Fox')
debugObject.createTestObject = () => {
    clearCurrentModel()
    if (defaultCube) scene.remove(defaultCube)
    const testObject = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.5, 0.2, 100, 16),
        new THREE.MeshStandardMaterial({ color: 0xffff00 })
    )
    testObject.position.set(0, 1, 0)
    scene.add(testObject)
    currentModel = testObject
}
debugObject.clearScene = () => {
    clearCurrentModel()
    defaultCube = createDefaultObject()
}

// Add GUI controls
const modelsFolder = gui.addFolder('Load Models')
modelsFolder.add(debugObject, 'loadDuck').name('Duck (GLTF)')
modelsFolder.add(debugObject, 'loadDuckBinary').name('Duck (Binary)')
modelsFolder.add(debugObject, 'loadDuckEmbedded').name('Duck (Embedded)')
modelsFolder.add(debugObject, 'loadFlightHelmet').name('Flight Helmet')
modelsFolder.add(debugObject, 'loadFox').name('Fox')

const testFolder = gui.addFolder('Testing')
testFolder.add(debugObject, 'createTestObject').name('Create Test Object')
testFolder.add(debugObject, 'clearScene').name('Clear to Default')

modelsFolder.open()
testFolder.open()

/**
 * Sizes
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () => {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight
    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()
    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
})

/**
 * Camera
 */
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 100)
camera.position.set(4, 4, 4)
scene.add(camera)

/**
 * Controls
 */
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.target.set(0, 1, 0)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

/**
 * Animate
 */
const clock = new THREE.Clock()
let oldElapsedTime = 0

const tick = () => {
    const elapsedTime = clock.getElapsedTime()
    const deltaTime = elapsedTime - oldElapsedTime
    oldElapsedTime = elapsedTime

    if (mixer) {
        mixer.update(deltaTime)
    }

    // Rotate default cube if it's visible
    if (defaultCube && defaultCube.parent === scene) {
        defaultCube.rotation.y += deltaTime * 0.5
    }

    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(tick)
}

tick()