import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Platform,
  Image,
  TextInput,
} from 'react-native';
import { Colors } from '../theme/colors';
import { useCart } from '../context/CartContext';
import { getProductImage, selectSemanticImages } from '../data/craftImages';
import { CraftImage } from './CraftImage';
import { MagneticButton } from './motion/MagneticButton';

interface CartDrawerProps {
  onCheckout?: () => void;
  onNavigateToProduct?: (productId: number) => void;
}

type DrawerStep = 'cart' | 'checkout' | 'certificate';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onCheckout,
  onNavigateToProduct,
}) => {
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    recordOrder,
  } = useCart();

  const [step, setStep] = useState<DrawerStep>('cart');
  const [recipientName, setRecipientName] = useState('Ananya Sharma');
  const [shippingAddress, setShippingAddress] = useState('42 Heritage Lane, Indiranagar');
  const [cityPincode, setCityPincode] = useState('Bengaluru — 560038');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'neft' | 'escrow'>('upi');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string>('');
  const [confirmedTimestamp, setConfirmedTimestamp] = useState<string>('');
  const [confirmedItems, setConfirmedItems] = useState(cart);
  const [confirmedTotal, setConfirmedTotal] = useState(0);

  if (!isCartOpen) return null;

  const handleStartCheckout = () => {
    setStep('checkout');
  };

  const handleConfirmOrder = () => {
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const orderId = `#GI-IND-2026-${orderNum}`;
    const timestamp = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const snapshotItems = [...cart];
    const snapshotTotal = cartSubtotal;
    setConfirmedOrderId(orderId);
    setConfirmedTimestamp(timestamp);
    setConfirmedItems(snapshotItems);
    setConfirmedTotal(snapshotTotal);
    recordOrder({
      orderId,
      timestamp,
      recipientName,
      shippingAddress,
      cityPincode,
      paymentMethod: paymentMethod === 'upi' ? 'UPI Instant Transfer' : paymentMethod === 'neft' ? 'Direct Guild NEFT' : 'Handcraft Escrow',
      items: snapshotItems,
      total: snapshotTotal,
      status: 'Confirmed · Guild Dispatch',
    });
    clearCart();
    setStep('certificate');
    onCheckout?.();
  };

  const handleClose = () => {
    setStep('cart');
    setIsCartOpen(false);
  };

  return (
    <Modal
      visible={isCartOpen}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />

        <View style={styles.drawer}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>
                  {step === 'cart'
                    ? '✦ ARTISAN CURATION'
                    : step === 'checkout'
                    ? '✦ DIRECT GUILD SETTLEMENT'
                    : '✦ GOVT DPIIT CERTIFICATE'}
                </Text>
              </View>
              <Text style={styles.headerTitle}>
                {step === 'cart'
                  ? `Shopping Bag (${cartCount})`
                  : step === 'checkout'
                  ? 'Fair-Trade Checkout'
                  : 'Order & Authenticity'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={handleClose}
              accessibilityLabel="Close Drawer"
            >
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* STEP 1: CART LIST VIEW */}
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <View style={styles.emptyIconCircle}>
                    <Text style={styles.emptyIcon}>🛍️</Text>
                  </View>
                  <Text style={styles.emptyTitle}>Your shopping bag is empty</Text>
                  <Text style={styles.emptySub}>
                    Discover 2,147 authentic Indian handicrafts from TRIFED Tribes India, KSHDC Cauvery Emporium, and certified regional guilds.
                  </Text>
                  <MagneticButton
                    style={styles.continueShoppingBtn}
                    onPress={handleClose}
                  >
                    <Text style={styles.continueShoppingText}>DISCOVER CRAFTS →</Text>
                  </MagneticButton>
                </View>
              ) : (
                <ScrollView style={styles.itemList} showsVerticalScrollIndicator={false}>
                  {cart.map((item, index) => (
                    <View key={`${item.product.id}-${item.variant || index}`} style={styles.itemRow}>
                      <CraftImage
                        source={getProductImage(item.product)}
                        fallbackSource={selectSemanticImages(item.product)[0]}
                        style={styles.cartItemThumb}
                        resizeMode="cover"
                      />

                      <View style={styles.itemInfo}>
                        <TouchableOpacity
                          onPress={() => {
                            setIsCartOpen(false);
                            onNavigateToProduct?.(item.product.id);
                          }}
                        >
                          <Text style={styles.itemName} numberOfLines={2}>
                            {item.product.name}
                          </Text>
                        </TouchableOpacity>
                        <Text style={styles.itemArtisan}>
                          Guild: {item.product.artisan_name || item.product.location}
                        </Text>
                        {item.variant ? (
                          <Text style={styles.itemVariant}>Variant: {item.variant}</Text>
                        ) : null}

                        <View style={styles.itemBottomRow}>
                          <Text style={styles.itemPrice}>
                            ₹{item.product.suggested_price.toLocaleString('en-IN')}
                          </Text>

                          <View style={styles.stepperContainer}>
                            <TouchableOpacity
                              style={styles.stepperBtn}
                              onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                            >
                              <Text style={styles.stepperBtnText}>−</Text>
                            </TouchableOpacity>
                            <Text style={styles.stepperCount}>{item.quantity}</Text>
                            <TouchableOpacity
                              style={styles.stepperBtn}
                              onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                            >
                              <Text style={styles.stepperBtnText}>+</Text>
                            </TouchableOpacity>
                          </View>

                          <TouchableOpacity
                            style={styles.removeBtn}
                            onPress={() => removeFromCart(item.product.id)}
                          >
                            <Text style={styles.removeText}>REMOVE</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </ScrollView>
              )}

              {cart.length > 0 && (
                <View style={styles.footer}>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabel}>SUBTOTAL</Text>
                    <Text style={styles.summaryValue}>
                      ₹{cartSubtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabelSub}>Direct Guild Dispatch & Insurance</Text>
                    <Text style={styles.summaryValueFree}>FREE</Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryLabelSub}>GI Authenticity Certificate</Text>
                    <Text style={styles.summaryValueFree}>INCLUDED</Text>
                  </View>

                  <MagneticButton
                    style={styles.checkoutBtn}
                    onPress={handleStartCheckout}
                  >
                    <Text style={styles.checkoutBtnText}>
                      PROCEED TO DIRECT CHECKOUT — ₹{cartSubtotal.toLocaleString('en-IN')}
                    </Text>
                  </MagneticButton>

                  <Text style={styles.disclaimerText}>
                    Direct fair-trade linkage — 100% surplus transfers to artisan cooperatives.
                  </Text>
                </View>
              )}
            </>
          )}

          {/* STEP 2: CHECKOUT FORM VIEW */}
          {step === 'checkout' && (
            <ScrollView style={styles.checkoutContainer} showsVerticalScrollIndicator={false}>
              <View style={styles.checkoutNotice}>
                <Text style={styles.checkoutNoticeTitle}>⚡ Fair-Trade Direct Settlement</Text>
                <Text style={styles.checkoutNoticeDesc}>
                  Your payment bypasses middlemen and is deposited directly to the artisan cooperative bank account.
                </Text>
              </View>

              <Text style={styles.formSectionTitle}>DELIVERY ADDRESS & CONTACT</Text>
              <View style={styles.formGroup}>
                <Text style={styles.inputFieldLabel}>FULL NAME</Text>
                <TextInput
                  style={styles.inputField}
                  value={recipientName}
                  onChangeText={setRecipientName}
                  placeholder="Recipient Name"
                />

                <Text style={styles.inputFieldLabel}>STREET ADDRESS</Text>
                <TextInput
                  style={styles.inputField}
                  value={shippingAddress}
                  onChangeText={setShippingAddress}
                  placeholder="Street and Area"
                />

                <Text style={styles.inputFieldLabel}>CITY & PINCODE</Text>
                <TextInput
                  style={styles.inputField}
                  value={cityPincode}
                  onChangeText={setCityPincode}
                  placeholder="City, State, Pincode"
                />
              </View>

              <Text style={styles.formSectionTitle}>PAYMENT METHOD</Text>
              <View style={styles.paymentMethods}>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'upi' && styles.paymentOptionActive,
                  ]}
                  onPress={() => setPaymentMethod('upi')}
                >
                  <Text style={styles.paymentOptionTitle}>📱 UPI Instant Transfer</Text>
                  <Text style={styles.paymentOptionDesc}>GPay, PhonePe, Paytm (0% processing fees)</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'neft' && styles.paymentOptionActive,
                  ]}
                  onPress={() => setPaymentMethod('neft')}
                >
                  <Text style={styles.paymentOptionTitle}>🏛️ Direct Guild Bank NEFT / IMPS</Text>
                  <Text style={styles.paymentOptionDesc}>Direct bank transfer to Weaver Cooperative</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'escrow' && styles.paymentOptionActive,
                  ]}
                  onPress={() => setPaymentMethod('escrow')}
                >
                  <Text style={styles.paymentOptionTitle}>💳 Card / Escrow Handcraft Protection</Text>
                  <Text style={styles.paymentOptionDesc}>Released upon courier delivery verification</Text>
                </TouchableOpacity>
              </View>

              {/* Order Economics Breakdown */}
              <View style={styles.checkoutSummaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Total Payable</Text>
                  <Text style={styles.summaryValue}>
                    ₹{cartSubtotal.toLocaleString('en-IN')}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabelSub}>Artisan Producer Share (92%)</Text>
                  <Text style={styles.summaryValueSub}>
                    ₹{Math.round(cartSubtotal * 0.92).toLocaleString('en-IN')}
                  </Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabelSub}>Weaver Welfare Fund (8%)</Text>
                  <Text style={styles.summaryValueSub}>
                    ₹{Math.round(cartSubtotal * 0.08).toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>

              <View style={styles.checkoutActionsRow}>
                <TouchableOpacity
                  style={styles.backBtn}
                  onPress={() => setStep('cart')}
                >
                  <Text style={styles.backBtnText}>← BACK TO BAG</Text>
                </TouchableOpacity>

                <MagneticButton
                  style={styles.confirmBtn}
                  onPress={handleConfirmOrder}
                >
                  <Text style={styles.confirmBtnText}>CONFIRM ORDER ✦</Text>
                </MagneticButton>
              </View>
            </ScrollView>
          )}

          {/* STEP 3: DIGITAL GI CERTIFICATE & CONFIRMATION */}
          {step === 'certificate' && (
            <ScrollView style={styles.certContainer} showsVerticalScrollIndicator={false}>
              <View style={styles.successBadgeBox}>
                <Text style={styles.successIcon}>✓</Text>
                <Text style={styles.successTitle}>Order Confirmed & Certified</Text>
                <Text style={styles.successSub}>
                  Direct guild dispatch initiated with Geographical Indication authenticity guarantee.
                </Text>
              </View>

              {/* Certificate Card */}
              <View style={styles.certificatePaper}>
                <View style={styles.certHeader}>
                  <Text style={styles.certBadge}>GOVERNMENT OF INDIA · DPIIT</Text>
                  <Text style={styles.certDocTitle}>PROVENANCE CERTIFICATE</Text>
                  <Text style={styles.certOrderRef}>{confirmedOrderId}</Text>
                  <Text style={styles.certDate}>Issued: {confirmedTimestamp}</Text>
                </View>

                <View style={styles.certDivider} />

                <View style={styles.certSection}>
                  <Text style={styles.certFieldLabel}>AUTHENTIC CRAFT HOLDER</Text>
                  <Text style={styles.certFieldValue}>{recipientName}</Text>
                  <Text style={styles.certFieldSub}>{shippingAddress}, {cityPincode}</Text>
                </View>

                <View style={styles.certSection}>
                  <Text style={styles.certFieldLabel}>DISPATCHED HERITAGE SPECIMENS</Text>
                  {confirmedItems.map((it, idx) => (
                    <View key={idx} style={styles.certProductRow}>
                      <Text style={styles.certProductName}>• {it.product.name} (x{it.quantity})</Text>
                      <Text style={styles.certProductCluster}>
                        Cluster: {it.product.location} · GI Registry Active
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={styles.certFooter}>
                  <View style={styles.certSealBox}>
                    <Text style={styles.certSealIcon}>⚜️</Text>
                    <Text style={styles.certSealText}>GENUINE HANDCRAFT GUARANTEE</Text>
                  </View>
                  <Text style={styles.certTotalAmount}>
                    Valuation: ₹{confirmedTotal.toLocaleString('en-IN')}
                  </Text>
                </View>
              </View>

              <MagneticButton
                style={styles.doneBtn}
                onPress={handleClose}
              >
                <Text style={styles.doneBtnText}>EXPLORE MORE CRAFTS →</Text>
              </MagneticButton>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(32, 33, 59, 0.6)',
    ...(Platform.OS === 'web' ? { backdropFilter: 'blur(6px)' } : {}),
  },
  backdrop: {
    flex: 1,
  },
  drawer: {
    width: Platform.OS === 'web' ? 460 : '90%',
    maxWidth: 500,
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 48 : 24,
    display: 'flex',
    flexDirection: 'column',
    borderTopLeftRadius: Platform.OS === 'web' ? 24 : 0,
    borderBottomLeftRadius: Platform.OS === 'web' ? 24 : 0,
    overflow: 'hidden',
    ...(Platform.OS === 'web' ? ({ boxShadow: '-12px 0 40px rgba(84, 38, 168, 0.2)' } as any) : {}),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFF',
    backgroundColor: '#FAF8FD',
  },
  headerBadge: {
    backgroundColor: '#F3EEFF',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  headerBadgeText: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
    letterSpacing: 0.8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.navyDark,
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8E4F0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  closeText: {
    fontSize: 14,
    color: Colors.navyDark,
    fontWeight: '700',
  },
  itemList: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  itemRow: {
    flexDirection: 'row',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F3EEFF',
    alignItems: 'flex-start',
  },
  cartItemThumb: {
    width: 68,
    height: 68,
    borderRadius: 14,
    backgroundColor: '#FAF8FD',
    marginRight: 14,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.navyDark,
    lineHeight: 19,
    marginBottom: 4,
  },
  itemArtisan: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  itemVariant: {
    fontSize: 11,
    color: Colors.violetElectric,
    fontWeight: '600',
    marginBottom: 8,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#F3EEFF',
    overflow: 'hidden',
  },
  stepperBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperBtnText: {
    fontSize: 14,
    color: Colors.purpleDeep,
    fontWeight: '700',
  },
  stepperCount: {
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '700',
    paddingHorizontal: 8,
    color: Colors.purpleDeep,
  },
  removeBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: '#FFF0F0',
  },
  removeText: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: Colors.coral,
    letterSpacing: 0.5,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F3EEFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyIcon: {
    fontSize: 28,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.navyDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  continueShoppingBtn: {
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.purpleDeep,
  },
  continueShoppingText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    letterSpacing: 1,
    fontWeight: '800',
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: '#F3EEFF',
    backgroundColor: '#FAF8FD',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 1,
    color: Colors.navyDark,
    fontWeight: '700',
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.purpleDeep,
  },
  summaryValueSub: {
    fontSize: 12,
    fontFamily: 'monospace',
    color: Colors.navyDark,
    fontWeight: '700',
  },
  summaryLabelSub: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  summaryValueFree: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.turquoise,
  },
  checkoutBtn: {
    backgroundColor: Colors.purpleDeep,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8, #8054E8)',
          boxShadow: '0 6px 18px rgba(84, 38, 168, 0.3)',
        }
      : {}),
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  disclaimerText: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 14,
  },
  /* CHECKOUT STYLES */
  checkoutContainer: {
    flex: 1,
    padding: 24,
  },
  checkoutNotice: {
    backgroundColor: '#FAF8FD',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#ECE7F7',
    marginBottom: 20,
  },
  checkoutNoticeTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.purpleDeep,
    marginBottom: 4,
  },
  checkoutNoticeDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  formSectionTitle: {
    fontSize: 10,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.textMuted,
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  formGroup: {
    marginBottom: 20,
  },
  inputFieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.navyDark,
    marginBottom: 4,
  },
  inputField: {
    backgroundColor: '#FAF8FD',
    borderWidth: 1,
    borderColor: '#ECE7F7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: Colors.navyDark,
    marginBottom: 12,
  },
  paymentMethods: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    marginBottom: 20,
  },
  paymentOption: {
    backgroundColor: '#FAF8FD',
    borderWidth: 1,
    borderColor: '#ECE7F7',
    borderRadius: 12,
    padding: 14,
  },
  paymentOptionActive: {
    borderColor: Colors.purpleDeep,
    backgroundColor: '#F3EEFF',
  },
  paymentOptionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.navyDark,
    marginBottom: 2,
  },
  paymentOptionDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  checkoutSummaryCard: {
    backgroundColor: '#FAF8FD',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECE7F7',
    marginBottom: 20,
  },
  checkoutActionsRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 40,
  },
  backBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#FAF8FD',
    borderWidth: 1,
    borderColor: '#ECE7F7',
  },
  backBtnText: {
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.textSecondary,
  },
  confirmBtn: {
    flex: 1,
    backgroundColor: Colors.purpleDeep,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8, #8054E8)',
          boxShadow: '0 6px 18px rgba(84, 38, 168, 0.3)',
        }
      : {}),
  },
  confirmBtnText: {
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  /* CERTIFICATE STYLES */
  certContainer: {
    flex: 1,
    padding: 24,
  },
  successBadgeBox: {
    alignItems: 'center',
    paddingVertical: 14,
    marginBottom: 16,
  },
  successIcon: {
    fontSize: 28,
    color: '#FFFFFF',
    backgroundColor: Colors.turquoise,
    width: 48,
    height: 48,
    borderRadius: 24,
    textAlign: 'center',
    lineHeight: 48,
    marginBottom: 10,
    fontWeight: '900',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.navyDark,
    marginBottom: 4,
  },
  successSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 18,
  },
  certificatePaper: {
    backgroundColor: '#FFF8ED',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#FFE2BD',
    marginBottom: 20,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 8px 24px rgba(255, 173, 90, 0.15)' } as any) : {}),
  },
  certHeader: {
    alignItems: 'center',
    marginBottom: 14,
  },
  certBadge: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  certDocTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: Colors.navyDark,
    letterSpacing: 0.5,
  },
  certOrderRef: {
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
    marginTop: 4,
  },
  certDate: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  certDivider: {
    height: 1,
    backgroundColor: '#FFE2BD',
    marginBottom: 14,
  },
  certSection: {
    marginBottom: 12,
  },
  certFieldLabel: {
    fontSize: 9,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#92400E',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  certFieldValue: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.navyDark,
  },
  certFieldSub: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  certProductRow: {
    marginTop: 6,
  },
  certProductName: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.navyDark,
  },
  certProductCluster: {
    fontSize: 10,
    color: Colors.textSecondary,
    fontFamily: 'monospace',
    marginLeft: 10,
  },
  certFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#FFE2BD',
  },
  certSealBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  certSealIcon: {
    fontSize: 16,
  },
  certSealText: {
    fontSize: 8.5,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: '#92400E',
  },
  certTotalAmount: {
    fontSize: 12,
    fontFamily: 'monospace',
    fontWeight: '800',
    color: Colors.purpleDeep,
  },
  doneBtn: {
    backgroundColor: Colors.purpleDeep,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    ...(Platform.OS === 'web'
      ? {
          backgroundImage: 'linear-gradient(135deg, #5426A8, #8054E8)',
          boxShadow: '0 6px 18px rgba(84, 38, 168, 0.3)',
        }
      : {}),
  },
  doneBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontFamily: 'monospace',
    fontWeight: '800',
    letterSpacing: 1,
  },
});
