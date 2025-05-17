import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, useWindowDimensions, ImageBackground, Platform } from 'react-native';
import { useEffect, useState } from 'react';
import { Moon, Sun, Search } from 'lucide-react-native';
import { useTheme } from '@/hooks/useTheme';
import { useLanguage } from '@/hooks/useLanguage';
import { api } from '@/lib/api/client';
import type { Category, Product } from '@/lib/api/types';

// Define banner images from Pexels
const BANNERS = [
  'https://images.pexels.com/photos/1020370/pexels-photo-1020370.jpeg',
  'https://images.pexels.com/photos/1549200/pexels-photo-1549200.jpeg',
  'https://images.pexels.com/photos/325153/pexels-photo-325153.jpeg'
];

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const { theme, toggleTheme, isDark } = useTheme();
  const { t, language, changeLanguage } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [currentBanner, setCurrentBanner] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
    const bannerInterval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % BANNERS.length);
    }, 5000);

    return () => clearInterval(bannerInterval);
  }, []);

  async function fetchData() {
    try {
      const [categoriesResponse, productsResponse] = await Promise.all([
        api.getCategories(),
        api.getProducts()
      ]);
      setCategories(categoriesResponse.data);
      setProducts(productsResponse.data);
    } catch (err) {
      setError('Error loading data');
    } finally {
      setLoading(false);
    }
  }

  const styles = createStyles(isDark, width);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerControls}>
          <TouchableOpacity onPress={toggleTheme} style={styles.iconButton}>
            {isDark ? <Sun size={24} color="#fff" /> : <Moon size={24} color="#000" />}
          </TouchableOpacity>
          <View style={styles.languageSelector}>
            {(['en', 'ru', 'uz'] as const).map((lang) => (
              <TouchableOpacity
                key={lang}
                onPress={() => changeLanguage(lang)}
                style={[
                  styles.langButton,
                  language === lang && styles.langButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.langButtonText,
                    language === lang && styles.langButtonTextActive,
                  ]}
                >
                  {lang.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Search size={20} color={isDark ? '#fff' : '#000'} />
          <Text style={styles.searchPlaceholder}>{t('common.search')}</Text>
        </View>
      </View>

      <View style={styles.categoriesSection}>
        <Text style={styles.sectionTitle}>{t('home.categories')}</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
        >
          {categories.map((category) => (
            <TouchableOpacity key={category.id} style={styles.categoryCard}>
              <Image
                source={{ uri: category.image }}
                style={styles.categoryImage}
              />
              <View style={styles.categoryOverlay}>
                <Text style={styles.categoryName}>
                  {category.name}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.productsSection}>
        <Text style={styles.sectionTitle}>{t('home.recommended')}</Text>
        <View style={styles.productsGrid}>
          {products.map((product) => (
            <TouchableOpacity key={product.id} style={styles.productCard}>
              <Image
                source={{ uri: product.image }}
                style={styles.productImage}
              />
              <View style={styles.productDetails}>
                <Text style={styles.productName} numberOfLines={2}>
                  {product.name}
                </Text>
                <Text style={styles.productDescription} numberOfLines={2}>
                  {product.description}
                </Text>
                <Text style={styles.productPrice}>
                  {product.price.toLocaleString()} сум
                </Text>
                <TouchableOpacity style={styles.addToCartButton}>
                  <Text style={styles.addToCartButtonText}>Add to Cart</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const createStyles = (isDark: boolean, width: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#1a1a1a' : '#fff',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: isDark ? '#1a1a1a' : '#fff',
    },
    loadingText: {
      color: isDark ? '#fff' : '#000',
      fontSize: 16,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: isDark ? '#1a1a1a' : '#fff',
      padding: 20,
    },
    errorText: {
      color: '#FF4D4D',
      fontSize: 16,
      marginBottom: 16,
      textAlign: 'center',
    },
    retryButton: {
      backgroundColor: '#FF4D4D',
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
    },
    retryButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      padding: 16,
      backgroundColor: isDark ? '#2a2a2a' : '#fff',
      paddingTop: Platform.OS === 'ios' ? 60 : 16,
    },
    headerControls: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    iconButton: {
      padding: 8,
      marginRight: 16,
    },
    languageSelector: {
      flexDirection: 'row',
      backgroundColor: isDark ? '#333' : '#f1f1f1',
      borderRadius: 8,
      padding: 4,
    },
    langButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 6,
    },
    langButtonActive: {
      backgroundColor: isDark ? '#fff' : '#000',
    },
    langButtonText: {
      color: isDark ? '#fff' : '#000',
      fontSize: 14,
      fontWeight: '500',
    },
    langButtonTextActive: {
      color: isDark ? '#000' : '#fff',
    },
    searchSection: {
      padding: 16,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: isDark ? '#333' : '#f1f1f1',
      borderRadius: 8,
      padding: 12,
    },
    searchPlaceholder: {
      marginLeft: 12,
      color: isDark ? '#999' : '#666',
      fontSize: 16,
    },
    categoriesSection: {
      padding: 16,
    },
    categoriesScroll: {
      marginTop: 16,
    },
    sectionTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      marginBottom: 16,
      color: isDark ? '#fff' : '#000',
    },
    categoryCard: {
      width: 160,
      height: 160,
      marginRight: 16,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative',
    },
    categoryImage: {
      width: '100%',
      height: '100%',
    },
    categoryOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: 12,
      backgroundColor: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(5px)',
    },
    categoryName: {
      color: '#fff',
      fontSize: 16,
      fontWeight: 'bold',
      textAlign: 'center',
    },
    productsSection: {
      padding: 16,
    },
    productsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    productCard: {
      width: (width - 48) / 2,
      marginBottom: 24,
      backgroundColor: isDark ? '#2a2a2a' : '#fff',
      borderRadius: 12,
      overflow: 'hidden',
      elevation: 3,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    productImage: {
      width: '100%',
      height: 180,
      backgroundColor: isDark ? '#333' : '#f1f1f1',
    },
    productDetails: {
      padding: 12,
    },
    productName: {
      fontSize: 16,
      fontWeight: '600',
      color: isDark ? '#fff' : '#000',
      marginBottom: 4,
      height: 44,
    },
    productDescription: {
      fontSize: 14,
      color: isDark ? '#999' : '#666',
      marginBottom: 8,
      height: 40,
    },
    productPrice: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#FF4D4D',
      marginBottom: 12,
    },
    addToCartButton: {
      backgroundColor: isDark ? '#FF4D4D' : '#FF4D4D',
      paddingVertical: 8,
      borderRadius: 6,
      alignItems: 'center',
    },
    addToCartButtonText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '600',
    },
  });