import 'dotenv/config';
import express, {type NextFunction, type Request, type Response} from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {
  createOrderInDb,
  createProductInDb,
  createPromoCodeInDb,
  createReviewInDb,
  deleteProductInDb,
  deletePromoCodeInDb,
  getAdminOrders,
  getOrCreateUser,
  getOrderById,
  getOrdersForUser,
  getStorefrontBundle,
  getUserState,
  replyToReviewInDb,
  togglePromoCodeInDb,
  updateOrderStatusInDb,
  updateProductInDb,
  updateStoreSettingsInDb,
  upsertUserState,
  verifyAdminPassword,
} from './src/db/store.ts';
import {type AuthRequest, optionalAuth, requireAuth} from './src/middleware/auth.ts';
import type {OrderStatus, StoreSettings} from './src/types/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function requireAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const headerVal = req.headers['x-admin-password'];
    const candidate = typeof headerVal === 'string' ? headerVal : '';
    const valid = await verifyAdminPassword(candidate);
    if (!valid) {
      res.status(401).json({error: 'Unauthorized: Invalid admin credentials'});
      return;
    }
    next();
  } catch (error) {
    console.error('Admin verification failed:', error);
    res.status(500).json({error: 'Internal server error'});
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.use(express.json({limit: '6mb'}));

  // Public storefront bundle (products, active/all promos, reviews, public settings)
  app.get('/api/storefront', async (_req: Request, res: Response) => {
    try {
      const bundle = await getStorefrontBundle();
      res.json(bundle);
    } catch (error) {
      console.error('GET /api/storefront failed:', error);
      res.status(500).json({error: 'Failed to load storefront data.'});
    }
  });

  // Public order tracking by order ID
  app.get('/api/orders/track/:id', async (req: Request, res: Response) => {
    try {
      const order = await getOrderById(req.params.id);
      if (!order) {
        res.status(404).json({error: 'Order not found.'});
        return;
      }
      res.json({order});
    } catch (error) {
      console.error('GET /api/orders/track/:id failed:', error);
      res.status(500).json({error: 'Failed to look up order.'});
    }
  });

  // Place order (guest or signed-in Google user)
  app.post('/api/orders', optionalAuth, async (req: AuthRequest, res: Response) => {
    try {
      const created = await createOrderInDb(req.body, req.user?.uid);
      res.status(201).json({order: created});
    } catch (error) {
      console.error('POST /api/orders failed:', error);
      res.status(500).json({error: 'Failed to place order.'});
    }
  });

  // Submit product review (guest or signed-in user)
  app.post('/api/reviews', optionalAuth, async (req: AuthRequest, res: Response) => {
    try {
      const created = await createReviewInDb(req.body, req.user?.uid);
      res.status(201).json({review: created});
    } catch (error) {
      console.error('POST /api/reviews failed:', error);
      res.status(500).json({error: 'Failed to save review.'});
    }
  });

  // Sync authenticated Google user record + persisted cart, wishlist, and personal orders
  app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' && req.user!.name.trim()
          ? req.user!.name.trim()
          : email.split('@')[0] || 'Shopper';

      const dbUser = await getOrCreateUser(uid, email, displayName);
      const [userState, userOrders] = await Promise.all([
        getUserState(uid),
        getOrdersForUser(uid),
      ]);

      res.json({
        user: {
          uid: dbUser.uid,
          name: dbUser.displayName ?? displayName,
          email: dbUser.email,
        },
        wishlistIds: userState.wishlistIds,
        cart: userState.cart,
        orders: userOrders,
      });
    } catch (error) {
      console.error('POST /api/auth/sync failed:', error);
      res.status(500).json({error: 'Failed to sync user session.'});
    }
  });

  // Save authenticated user's cart and wishlist state
  app.put('/api/user/state', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' ? req.user!.name.trim() : undefined;
      const dbUser = await getOrCreateUser(uid, email, displayName);

      const wishlistIds = Array.isArray(req.body?.wishlistIds)
        ? req.body.wishlistIds.filter((id: unknown): id is string => typeof id === 'string')
        : [];
      const cart = Array.isArray(req.body?.cart) ? req.body.cart : [];

      await upsertUserState(dbUser.id, wishlistIds, cart);
      res.json({ok: true});
    } catch (error) {
      console.error('PUT /api/user/state failed:', error);
      res.status(500).json({error: 'Failed to save user state.'});
    }
  });

  // Admin unlock & initial full order load
  app.post('/api/admin/login', async (req: Request, res: Response) => {
    try {
      const candidate = typeof req.body?.password === 'string' ? req.body.password : '';
      const valid = await verifyAdminPassword(candidate);
      if (!valid) {
        res.status(401).json({error: 'Incorrect Admin Password. Access denied.'});
        return;
      }
      const allOrders = await getAdminOrders();
      res.json({ok: true, orders: allOrders});
    } catch (error) {
      console.error('POST /api/admin/login failed:', error);
      res.status(500).json({error: 'Failed to verify admin password.'});
    }
  });

  app.get('/api/admin/orders', requireAdmin, async (_req: Request, res: Response) => {
    try {
      const allOrders = await getAdminOrders();
      res.json({orders: allOrders});
    } catch (error) {
      console.error('GET /api/admin/orders failed:', error);
      res.status(500).json({error: 'Failed to load orders.'});
    }
  });

  app.post('/api/admin/products', requireAdmin, async (req: Request, res: Response) => {
    try {
      const created = await createProductInDb(req.body);
      res.status(201).json({product: created});
    } catch (error) {
      console.error('POST /api/admin/products failed:', error);
      res.status(500).json({error: 'Failed to create product.'});
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const updated = await updateProductInDb({...req.body, id: req.params.id});
      if (!updated) {
        res.status(404).json({error: 'Product not found.'});
        return;
      }
      res.json({product: updated});
    } catch (error) {
      console.error('PUT /api/admin/products/:id failed:', error);
      res.status(500).json({error: 'Failed to update product.'});
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      await deleteProductInDb(req.params.id);
      res.json({ok: true});
    } catch (error) {
      console.error('DELETE /api/admin/products/:id failed:', error);
      res.status(500).json({error: 'Failed to delete product.'});
    }
  });

  app.patch('/api/admin/orders/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      const updated = await updateOrderStatusInDb(
        req.params.id,
        req.body?.status as OrderStatus,
      );
      if (!updated) {
        res.status(404).json({error: 'Order not found.'});
        return;
      }
      res.json({order: updated});
    } catch (error) {
      console.error('PATCH /api/admin/orders/:id failed:', error);
      res.status(500).json({error: 'Failed to update order status.'});
    }
  });

  app.post('/api/admin/reviews/:id/reply', requireAdmin, async (req: Request, res: Response) => {
    try {
      const reply = typeof req.body?.reply === 'string' ? req.body.reply.trim() : '';
      const updated = await replyToReviewInDb(req.params.id, reply);
      if (!updated) {
        res.status(404).json({error: 'Review not found.'});
        return;
      }
      res.json({review: updated});
    } catch (error) {
      console.error('POST /api/admin/reviews/:id/reply failed:', error);
      res.status(500).json({error: 'Failed to save reply.'});
    }
  });

  app.post('/api/admin/promos', requireAdmin, async (req: Request, res: Response) => {
    try {
      const created = await createPromoCodeInDb(req.body);
      res.status(201).json({promo: created});
    } catch (error) {
      console.error('POST /api/admin/promos failed:', error);
      res.status(500).json({error: 'Failed to create promo code.'});
    }
  });

  app.patch('/api/admin/promos/:id/toggle', requireAdmin, async (req: Request, res: Response) => {
    try {
      const updated = await togglePromoCodeInDb(req.params.id);
      if (!updated) {
        res.status(404).json({error: 'Promo code not found.'});
        return;
      }
      res.json({promo: updated});
    } catch (error) {
      console.error('PATCH /api/admin/promos/:id/toggle failed:', error);
      res.status(500).json({error: 'Failed to toggle promo code.'});
    }
  });

  app.delete('/api/admin/promos/:id', requireAdmin, async (req: Request, res: Response) => {
    try {
      await deletePromoCodeInDb(req.params.id);
      res.json({ok: true});
    } catch (error) {
      console.error('DELETE /api/admin/promos/:id failed:', error);
      res.status(500).json({error: 'Failed to delete promo code.'});
    }
  });

  app.put('/api/admin/settings', requireAdmin, async (req: Request, res: Response) => {
    try {
      const {adminPassword: _ignored, ...safePatch} = (req.body ?? {}) as Partial<StoreSettings>;
      const updated = await updateStoreSettingsInDb(safePatch);
      res.json({settings: updated});
    } catch (error) {
      console.error('PUT /api/admin/settings failed:', error);
      res.status(500).json({error: 'Failed to update store settings.'});
    }
  });

  app.put('/api/admin/password', requireAdmin, async (req: Request, res: Response) => {
    try {
      const currentPassword =
        typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
      const newPassword =
        typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

      const valid = await verifyAdminPassword(currentPassword);
      if (!valid) {
        res.status(401).json({error: 'Current admin password is incorrect.'});
        return;
      }
      if (newPassword.length < 4) {
        res.status(400).json({error: 'New password must be at least 4 characters.'});
        return;
      }

      await updateStoreSettingsInDb({adminPassword: newPassword});
      res.json({ok: true});
    } catch (error) {
      console.error('PUT /api/admin/password failed:', error);
      res.status(500).json({error: 'Failed to change admin password.'});
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
