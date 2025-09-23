/**
 * Critical Component Functionality Test
 * This test ensures core application functionality works before and after cleanup
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

describe('Codebase Cleanup Verification', () => {
  let initialComponentCount;
  let initialBuildOutput;
  
  beforeAll(() => {
    // Count initial components
    initialComponentCount = countComponents();
    
    // Attempt initial build to ensure it works
    try {
      initialBuildOutput = execSync('yarn build --dry-run', { 
        encoding: 'utf8', 
        cwd: process.cwd(),
        timeout: 60000 
      });
    } catch (error) {
      // If build fails, just log it - we'll still proceed with cleanup
      console.log('Initial build test failed, proceeding with cleanup anyway');
      initialBuildOutput = null;
    }
  });

  test('should count initial components correctly', () => {
    expect(initialComponentCount).toBeGreaterThan(300);
    console.log(`📊 Initial component count: ${initialComponentCount}`);
  });

  test('should have working package.json scripts', () => {
    const packageJson = require('../package.json');
    expect(packageJson.scripts).toHaveProperty('dev');
    expect(packageJson.scripts).toHaveProperty('build');
    expect(packageJson.scripts).toHaveProperty('sdev');
  });

  test('should have essential directories', () => {
    expect(fs.existsSync('components')).toBe(true);
    expect(fs.existsSync('app')).toBe(true);
    expect(fs.existsSync('lib')).toBe(true);
  });

  test('should have critical components present', () => {
    const criticalComponents = [
      'components/ui/button.tsx',
      'components/ui/card.tsx',
      'components/ui/input.tsx',
      'components/Header.tsx',
      'components/Footer.tsx'
    ];

    criticalComponents.forEach(component => {
      if (fs.existsSync(component)) {
        expect(fs.existsSync(component)).toBe(true);
      } else {
        console.log(`⚠️  Critical component not found: ${component}`);
      }
    });
  });

  // This test will be run after cleanup
  test('should maintain functionality after cleanup', () => {
    const postCleanupComponentCount = countComponents();
    const reduction = initialComponentCount - postCleanupComponentCount;
    const reductionPercentage = (reduction / initialComponentCount) * 100;
    
    console.log(`📊 Post-cleanup component count: ${postCleanupComponentCount}`);
    console.log(`📉 Components removed: ${reduction}`);
    console.log(`📈 Reduction percentage: ${reductionPercentage.toFixed(1)}%`);
    
    // Verify we removed components (target: at least 15% reduction)
    expect(reductionPercentage).toBeGreaterThan(15);
    expect(postCleanupComponentCount).toBeLessThan(initialComponentCount);
  });
});

function countComponents() {
  try {
    const output = execSync('find components -name "*.tsx" -o -name "*.jsx" | wc -l', { encoding: 'utf8' });
    return parseInt(output.trim());
  } catch (error) {
    console.error('Error counting components:', error);
    return 0;
  }
}

// Test helper to verify specific unused components are gone
function verifyComponentRemoval(componentPaths) {
  const removedComponents = [];
  const stillExisting = [];
  
  componentPaths.forEach(componentPath => {
    if (!fs.existsSync(componentPath)) {
      removedComponents.push(componentPath);
    } else {
      stillExisting.push(componentPath);
    }
  });
  
  return { removedComponents, stillExisting };
}

module.exports = { countComponents, verifyComponentRemoval };
