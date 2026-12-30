import React from 'react';
import { motion } from 'motion/react';
import { User, LogOut, Package, Calendar, ArrowLeft } from 'lucide-react';
import { UserProfile, DbOrder, dbService } from '../lib/dbService';
import { formatArs, orderBadge } from '../lib/orderDisplay';
import { EASE_OUT } from '../lib/motion';
import { DeliverySummary } from './DeliverySummary';
import { PRODUCTS } from '../data/products';
import { Product } from '../types';

interface ProfileViewProps {
  currentUser: UserProfile;
  orders: DbOrder[];
  onLogout: () => void;
  /** Solo en los dispositivos donde se abrió la página de pedidos con la cuenta de la tienda. */
  onManageOrders?: () => void;
  onWithdraw: (orderId: string) => void;
  onSelectProduct: (product: Product) => void;
  onBack: () => void;
}

export function ProfileView({ currentUser, orders, onLogout, onManageOrders, onWithdraw, onSelectProduct, onBack }: ProfileViewProps) {
  const handleLogoutClick = async () => {
    try {
      await dbService.logout();
      onLogout();
    } catch (e) {
      console.error('Error logging out:', e);
    }
  };

  return (
    <div className="min-h-[85vh] bg-xam-cream p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Breadcrumbs */}
        <div className="flex items-center justify-between">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-xam-teal/60 hover:text-xam-teal transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} /> Volver al catálogo
          </button>
          
          <span className="text-[9px] font-black uppercase tracking-[0.25em] text-xam-teal/40">Miembro desde: {currentUser.createdAt || new Date().toLocaleDateString('es-AR')}</span>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: User Details card */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="lg:col-span-4 bg-white rounded-[2.5rem] border border-xam-teal/5 shadow-xl p-8 relative overflow-hidden grain"
          >
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-xam-teal text-white rounded-full flex items-center justify-center font-black text-2xl shadow-inner">
                  {(currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-lg font-black uppercase tracking-tight text-xam-dark">
                    {currentUser.displayName || currentUser.email.split('@')[0]}
                  </h3>
                  <p className="text-xs text-xam-teal/60 font-bold">{currentUser.email}</p>
                </div>
              </div>

              <div className="border-t border-xam-teal/5 pt-6 space-y-4">
                <div className="flex items-center gap-3 text-xs font-bold text-xam-dark/70">
                  <User size={16} className="text-xam-teal" />
                  <span>Tipo de Cuenta: Cliente Registrado</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-xam-dark/70">
                  <Calendar size={16} className="text-xam-teal" />
                  <span>Registro: {currentUser.createdAt || new Date().toLocaleDateString('es-AR')}</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-xam-dark/70">
                  <Package size={16} className="text-xam-teal" />
                  <span>Total Pedidos: {orders ? orders.length : 0} compras</span>
                </div>
              </div>

              {onManageOrders && (
                <button
                  type="button"
                  onClick={onManageOrders}
                  className="w-full min-h-12 mb-3 bg-xam-teal text-white hover:bg-xam-dark rounded-full label-caps transition-colors flex items-center justify-center gap-2"
                >
                  <Package size={16} aria-hidden="true" /> Pedidos de la tienda
                </button>
              )}

              <button 
                onClick={handleLogoutClick}
                className="w-full py-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-full font-black text-[10px] uppercase tracking-widest transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <LogOut size={14} /> Cerrar Sesión
              </button>
            </div>
          </motion.div>

          {/* Right Column: Order History list */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.06 }}
            className="lg:col-span-8 space-y-6"
          >
            <div className="flex justify-between items-baseline">
              <h2 className="text-2xl font-black uppercase tracking-tighter text-xam-dark">Historial de Pedidos</h2>
              <span className="text-[10px] font-black uppercase tracking-widest text-xam-teal/50">Total: {orders ? orders.length : 0}</span>
            </div>

            <div className="space-y-4">
              {!orders || orders.length === 0 ? (
                <div className="bg-white rounded-[2.5rem] border border-xam-teal/5 shadow-sm p-12 text-center space-y-4 grain">
                  <div className="text-6xl opacity-30">📦</div>
                  <p className="text-sm font-black uppercase tracking-widest opacity-40">Todavía no compraste nada.</p>
                  <button 
                    onClick={onBack}
                    className="px-6 py-3 bg-xam-teal text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-xam-dark transition-colors shadow"
                  >
                    Ir a comprar
                  </button>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="bg-white rounded-[2.5rem] border border-xam-teal/5 shadow-xl p-8 space-y-6 relative overflow-hidden grain">
                    <div className="flex justify-between items-start flex-wrap gap-4">
                      <div>
                        <span className="text-sm font-black text-xam-teal block tabular-nums">{order.id}</span>
                        <span className="text-xs font-bold text-xam-muted block">{order.date}</span>
                      </div>
                      <span className={`label-caps px-3 py-1 rounded-full ${orderBadge(order).className}`}>
                        {orderBadge(order).label}
                      </span>
                    </div>

                    {/* Order Items */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-xam-teal/5 py-4">
                      {(order.items || []).map((item, idx) => {
                        if (!item) return null;
                        const originalProduct = PRODUCTS.find(p => p.id === item.id);
                        return (
                          <div 
                            key={idx} 
                            onClick={() => {
                              if (originalProduct) {
                                onSelectProduct(originalProduct);
                              }
                            }}
                            className="flex items-center gap-3 bg-xam-cream/20 p-3 rounded-2xl border border-xam-teal/5 hover:border-xam-teal/20 transition-colors cursor-pointer group"
                          >
                            <div className={`w-12 h-12 rounded-xl ${(item.color || originalProduct?.color || 'bg-xam-cream')} flex items-center justify-center shadow-inner overflow-hidden shrink-0 grain`}>
                              <img 
                                src={item.image || originalProduct?.image} 
                                alt={item.name || originalProduct?.name || ''}
                                className="w-4/5 h-4/5 object-contain group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-black truncate uppercase tracking-tight text-xam-dark">{item.name || originalProduct?.name}</p>
                              <p className="text-[10px] text-xam-teal font-bold">{formatArs(item.price * order.exchangeRate)}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {order.paymentState !== 'refunded' && <DeliverySummary delivery={order.delivery} isDone={order.fulfilled} />}

                    <div className="flex justify-between items-baseline">
                      <span className="text-[9px] font-black uppercase tracking-wider opacity-40">{order.paymentState === 'approved' ? 'Monto total pagado' : 'Monto total'}</span>
                      <span className="font-sans font-black text-xam-teal tracking-tighter text-xl">
                        {formatArs(order.totalArs)}
                      </span>
                    </div>

                    {order.withdrawalCode ? (
                      <p className="text-sm font-medium text-xam-dark">
                        Pediste devolver esta compra. Tu código es <span className="font-bold tabular-nums">{order.withdrawalCode}</span>.
                      </p>
                    ) : order.paymentState !== 'refunded' && (
                      <button
                        type="button"
                        onClick={() => onWithdraw(order.id)}
                        className="min-h-11 text-sm font-bold text-xam-teal underline underline-offset-4 hover:text-xam-dark"
                      >
                        Arrepentirme de esta compra
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
