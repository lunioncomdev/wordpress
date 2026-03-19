export interface WPPost {
  id: number;
  title: { rendered: string };
  status: 'publish' | 'draft' | 'private' | 'pending' | 'future';
  link: string;
  slug: string;
  date: string;
  meta?: {
    _elementor_edit_mode?: string;
    _elementor_data?: string; // JSON string of ElementorData
    _elementor_template_type?: string;
    _elementor_version?: string;
    [key: string]: unknown;
  };
  // elementor_library custom post type extras
  template_type?: string[];
}

export type WPPage = WPPost;

export interface WPSiteInfo {
  name: string;
  description: string;
  url: string;
  home: string;
  gmt_offset: string;
}
