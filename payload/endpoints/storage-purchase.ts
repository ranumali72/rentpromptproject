
export const storagepurchase = async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { sizeMB } = req.body;
    const userId = req.user.id;

    try {
      // Define purchase options with their costs and storage amounts
      const purchaseOptions = {
        20: { cost: 10, storage: 20 },
        45: { cost: 20, storage: 45 },
        100: { cost: 30, storage: 100 }
      };

      // Validate purchase option
      if (!Object.keys(purchaseOptions).includes(String(sizeMB))) {
        return res.status(400).json({ error: 'Invalid storage size' });
      }

      const selectedOption = purchaseOptions[sizeMB];
      
      // Get current user data
      const user = await req.payload.findByID({
        collection: 'users',
        id: userId
      });

      // Check coin balance
      if (user.coinBalance < selectedOption.cost) {
        return res.status(400).json({ error: 'Not enough coins' });
      }

      // Update user
      await req.payload.update({
        collection: 'users',
        id: userId,
        data: {
          coinBalance: user.coinBalance - selectedOption.cost,
          assetStorageLimitMB: (user.assetStorageLimitMB || 30) + selectedOption.storage
        }
      });

      return res.json({ 
        success: true,
        newLimit: (user.assetStorageLimitMB || 30) + selectedOption.storage
      });

    } catch (error) {
      console.error('Error purchasing storage:', error);
      return res.status(500).json({ error: 'Error purchasing storage' });
    }
}