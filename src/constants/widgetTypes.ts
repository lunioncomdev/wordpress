export interface WidgetDef {
  type: string;
  label: string;
  category: string;
  defaultSettings: Record<string, unknown>;
}

export const WIDGET_CATALOG: WidgetDef[] = [
  { type: 'heading', label: 'Titre', category: 'Basique', defaultSettings: { title: 'Votre titre', header_size: 'h2', align: 'left' } },
  { type: 'text-editor', label: 'Éditeur de texte', category: 'Basique', defaultSettings: { editor: '<p>Votre contenu ici...</p>' } },
  { type: 'image', label: 'Image', category: 'Basique', defaultSettings: { image: { url: '', alt: '' }, image_size: 'full' } },
  { type: 'button', label: 'Bouton', category: 'Basique', defaultSettings: { text: 'Cliquez ici', link: { url: '#' }, align: 'left' } },
  { type: 'divider', label: 'Séparateur', category: 'Basique', defaultSettings: { color: '#ddd', weight: '1', style: 'solid' } },
  { type: 'spacer', label: 'Espaceur', category: 'Basique', defaultSettings: { space: { size: 50, unit: 'px' } } },
  { type: 'video', label: 'Vidéo', category: 'Médias', defaultSettings: { video_type: 'youtube', youtube_url: '' } },
  { type: 'image-gallery', label: 'Galerie', category: 'Médias', defaultSettings: { gallery: [] } },
  { type: 'icon', label: 'Icône', category: 'Éléments', defaultSettings: { selected_icon: { library: 'fa-solid', value: 'fas fa-star' } } },
  { type: 'icon-list', label: 'Liste d\'icônes', category: 'Éléments', defaultSettings: { icon_list: [{ text: 'Élément 1', selected_icon: { library: 'fa-solid', value: 'fas fa-check' } }] } },
  { type: 'counter', label: 'Compteur', category: 'Éléments', defaultSettings: { starting_number: 0, ending_number: 100, suffix: '', prefix: '' } },
  { type: 'progress', label: 'Barre de progression', category: 'Éléments', defaultSettings: { title: 'Design', percent: { size: 75 } } },
  { type: 'testimonial', label: 'Témoignage', category: 'Éléments', defaultSettings: { content: 'Votre témoignage ici.', name: 'Nom Client', job: 'Titre' } },
  { type: 'tabs', label: 'Onglets', category: 'Éléments', defaultSettings: { tabs: [{ tab_title: 'Onglet 1', tab_content: 'Contenu 1' }, { tab_title: 'Onglet 2', tab_content: 'Contenu 2' }] } },
  { type: 'accordion', label: 'Accordéon', category: 'Éléments', defaultSettings: { items: [{ tab_title: 'Question 1', tab_content: 'Réponse 1' }] } },
  { type: 'social-icons', label: 'Icônes sociales', category: 'Éléments', defaultSettings: { social_icon_list: [{ social_icon: { library: 'fab', value: 'fab fa-facebook' }, link: { url: '#' } }] } },
  { type: 'html', label: 'HTML personnalisé', category: 'Avancé', defaultSettings: { html: '<div>Votre HTML ici</div>' } },
  { type: 'shortcode', label: 'Shortcode', category: 'Avancé', defaultSettings: { shortcode: '[votre_shortcode]' } },
  { type: 'wp-widget-tag_cloud', label: 'Widget WP', category: 'Avancé', defaultSettings: {} },
];

export const WIDGET_CATEGORIES = [...new Set(WIDGET_CATALOG.map((w) => w.category))];
