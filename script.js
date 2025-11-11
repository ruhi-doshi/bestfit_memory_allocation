// --- Global State Variables ---
let memoryBlocks = []; // Stores the current state of memory blocks (allocated partitions and free holes)
let processes = [];    // Stores the list of processes to be allocated
let steps = [];        // Stores historical states for step-by-step navigation
let currentStep = 0;   // Index of the current step being viewed
let blockIdCounter = 0; // Counter for assigning unique IDs (B1, B2, H1, H2, etc.)

// --- DOM Element References ---
const memoryDiv = document.getElementById("memoryDisplay");
const logOutput = document.getElementById("logOutput");
const nextStepBtn = document.getElementById("nextStep");
const prevStepBtn = document.getElementById("prevStep");

// --- Event Listeners ---
document.getElementById("startBtn").onclick = startAllocation;
document.getElementById("resetBtn").onclick = resetAll;
nextStepBtn.onclick = () => showStep(++currentStep);
prevStepBtn.onclick = () => showStep(--currentStep);

// --- Helper Functions ---

/**
 * Creates a deep copy of the memory block array to save independent state for steps.
 * @param {Array<Object>} blocks - The memory blocks array.
 * @returns {Array<Object>} A deep copy of the blocks.
 */
function deepCopy(blocks) {
    // Using JSON parse/stringify for a reliable deep copy of simple objects
    return JSON.parse(JSON.stringify(blocks));
}

/**
 * Clears all simulation data, resets state variables, and updates the UI.
 */
function resetAll() {
    memoryDiv.innerHTML = "";
    logOutput.innerText = "";
    memoryBlocks = [];
    processes = [];
    steps = [];
    currentStep = 0;
    blockIdCounter = 0;
    updateButtonStates();
    logOutput.innerText = "Simulation reset. Ready to start.";
}

/**
 * Custom notification function to replace the forbidden window.alert().
 * @param {string} message - The message to display in the log output as a warning.
 */
function displayAlert(message) {
    logOutput.innerText = `⚠️ ATTENTION:\n${message}`;
    logOutput.style.backgroundColor = '#fef2f2';
    logOutput.style.borderColor = '#ef4444';
    setTimeout(() => {
        logOutput.style.backgroundColor = '#fdf4ff';
        logOutput.style.borderColor = '#d8b4fe';
    }, 3000);
}

/**
 * Parses user input, initializes memory blocks and processes, and starts the simulation.
 */
function startAllocation() {
    resetAll();

    const memoryInput = document.getElementById("memoryInput").value.trim();
    const processInput = document.getElementById("processInput").value.trim();

    if (!memoryInput || !processInput) return displayAlert("Please enter memory and process sizes.");

    // 1. Initialize Memory Blocks (B#)
    memoryBlocks = memoryInput.split(",").map((x) => {
        const size = parseInt(x.trim());
        if (isNaN(size) || size <= 0) return null;
        blockIdCounter++;
        return {
            id: `B${blockIdCounter}`, // Initial blocks use 'B' ID
            size: size,
            allocated: false,
            process: null,
            internalFragmentation: 0,
            holeSize: size // Initial size is the hole size
        };
    }).filter(b => b !== null);

    // 2. Initialize Processes (P#)
    processes = processInput.split(",").map((x, i) => {
        const size = parseInt(x.trim());
        if (isNaN(size) || size <= 0) return null;
        return {
            id: `P${i + 1}`,
            size: size,
            allocatedBlockId: null,
        };
    }).filter(p => p !== null);

    if (memoryBlocks.length === 0 || processes.length === 0) return displayAlert("Please enter valid positive numbers for sizes.");

    // 3. Save initial state (Step 0)
    steps.push({
        memory: deepCopy(memoryBlocks),
        log: `--- INITIAL STATE ---\nTotal ${memoryBlocks.length} memory blocks (B#) ready for allocation.`
    });

    // 4. Run the allocation algorithm and populate the steps array
    bestFitStepwise();
    
    // 5. Start visualization
    showStep(0);
}

// --- Core Allocation Logic ---

/**
 * Implements the Best-Fit memory allocation algorithm step-by-step.
 * Uses Dynamic Partitioning, meaning blocks are split to eliminate internal fragmentation.
 */
function bestFitStepwise() {
    processes.forEach((p) => {
        let bestIdx = -1;
        let minDifference = Infinity; // Tracks the smallest leftover hole size
        let stepLog = `--- ALLOCATING ${p.id} (size ${p.size} KB) ---\n`;
        
        // 1. Search for the Best Fit Hole
        stepLog += "Searching for Best Fit Hole (smallest available hole size):\n";
        
        memoryBlocks.forEach((b, i) => {
            if (!b.allocated && b.size >= p.size) {
                const difference = b.size - p.size;
                stepLog += `→ Checking ${b.id} (size ${b.size} KB). Remainder (Hole): ${difference} KB\n`;

                // Best fit is the smallest difference greater than or equal to zero
                if (difference < minDifference) {
                    minDifference = difference;
                    bestIdx = i;
                }
            } else if (b.allocated) {
                 stepLog += `→ Checking ${b.id} (occupied by ${b.process}). Partition size: ${b.size} KB\n`;
            }
        });

        // 2. Allocation or Failure
        if (bestIdx !== -1) {
            const block = memoryBlocks[bestIdx];
            p.allocatedBlockId = block.id;

            const originalId = block.id;
            const remainder = block.size - p.size;

            // Update the existing block: it becomes the allocated partition
            block.size = p.size;
            block.allocated = true;
            block.process = p.id;
            block.internalFragmentation = 0; // Key feature of Dynamic Allocation
            block.holeSize = 0; // Block is no longer a hole

            stepLog += `✅ ${p.id} allocated to **${originalId}** (Partition Size: ${p.size} KB)\n`;

            // 3. Splitting: Create a new hole (External Fragmentation) if remainder > 0
            if (remainder > 0) {
                blockIdCounter++;
                const newHole = {
                    id: `H${blockIdCounter}`, // New holes get 'H' ID
                    size: remainder,
                    allocated: false,
                    process: null,
                    internalFragmentation: 0,
                    holeSize: remainder
                };
                // Insert the new hole immediately after the allocated partition
                memoryBlocks.splice(bestIdx + 1, 0, newHole);
                stepLog += `🛠️ **Block Split:** Original block ${originalId} split. New Hole **${newHole.id}** created with size ${remainder} KB.\n`;
            } else {
                stepLog += `⭐ Perfect Fit! No new hole created.\n`;
            }
        } else {
            // Process cannot be allocated
            stepLog += `❌ **FAILURE:** No suitable free block found for ${p.id} (size ${p.size} KB).\n`;
            p.allocatedBlockId = "None";
        }

        // 4. Save Current State
        const finalState = deepCopy(memoryBlocks);
        steps.push({
            memory: finalState,
            log: stepLog + "\n--- CURRENT MEMORY STATE ---\n" +
                 finalState.map(b => 
                    `${b.id}: ${b.allocated 
                        ? `Allocated to ${b.process} (${b.size} KB). Internal Frag: ${b.internalFragmentation} KB` 
                        : `Free Hole (${b.size} KB). Hole Size: ${b.holeSize} KB`}`
                    ).join("\n")
        });
    });

    // Add final summary step
    const totalHoleSpace = memoryBlocks.filter(b => !b.allocated).reduce((sum, b) => sum + b.size, 0);
    steps.push({
        memory: deepCopy(memoryBlocks),
        log: `--- ALLOCATION COMPLETE ---\n\n` +
            `Total External Fragmentation (Sum of all Holes): ${totalHoleSpace} KB\n` +
            `Internal Fragmentation is 0 KB due to Dynamic Allocation (splitting blocks).`
    });
}

// --- UI Rendering ---

/**
 * Renders the memory visualization by manipulating the DOM.
 * @param {Array<Object>} state - The memory blocks array to render.
 */
function renderMemory(state) {
    memoryDiv.innerHTML = ""; // Clear existing blocks

    // Determine the largest size for visual scaling
    const max_size = state.reduce((max, b) => Math.max(max, b.size), 0);

    state.forEach((b) => {
        const block = document.createElement("div");

        // Set CSS class based on allocation status
        let blockClass = "memory-block";
        blockClass += b.allocated ? " allocated" : " hole";
        block.className = blockClass;

        // Visual sizing: use a larger base width for allocated blocks vs. holes for better distinction
        const baseWidth = b.allocated ? 130 : 80; 
        // Scale width slightly based on size relative to the largest block
        block.style.width = `${Math.max(baseWidth, baseWidth * (b.size / max_size) * 1.5)}px`;

        // Build the content HTML
        let contentHTML = `<strong>${b.id}</strong><br>`;
        contentHTML += `<small>${b.allocated ? `Allocated: ${b.process}` : ' '}</small><br>`;
        contentHTML += `Size: ${b.size} KB<br>`;

        // Display Hole size for free blocks, and empty space for allocated (since internal frag is 0)
        if (!b.allocated) {
            contentHTML += `<span class="fragmentation">Hole: ${b.holeSize} KB</span>`;
        } else {
            contentHTML += `<span class="fragmentation"></span>`; // Keep space for layout consistency
        }

        block.innerHTML = contentHTML;
        memoryDiv.appendChild(block);
    });
}

/**
 * Navigates to and displays a specific step in the simulation.
 * @param {number} index - The step index to display.
 */
function showStep(index) {
    // Clamp index to valid bounds
    if (index < 0) currentStep = 0;
    else if (index >= steps.length) currentStep = steps.length - 1;
    else currentStep = index;

    updateButtonStates();

    const step = steps[currentStep];
    if (step) {
        renderMemory(step.memory); // Update memory visualization
        logOutput.innerText = step.log; // Update step log
    }
}

/**
 * Updates the disabled status of the step navigation buttons.
 */
function updateButtonStates() {
    prevStepBtn.disabled = currentStep <= 0;
    nextStepBtn.disabled = currentStep >= steps.length - 1 || steps.length === 0;
}

// Ensure buttons are correctly initialized on script load
updateButtonStates();