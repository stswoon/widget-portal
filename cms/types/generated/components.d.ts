import type { Schema, Struct } from '@strapi/strapi';

export interface WidgetsBannerWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_banner_widgets';
  info: {
    displayName: 'BannerWidget';
  };
  attributes: {
    ctaHref: Schema.Attribute.String;
    ctaLabel: Schema.Attribute.String;
    image: Schema.Attribute.String;
    kicker: Schema.Attribute.String;
    searchEnabled: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface WidgetsBreadcrumbWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_breadcrumb_widgets';
  info: {
    displayName: 'BreadcrumbWidget';
  };
  attributes: {
    items: Schema.Attribute.JSON;
  };
}

export interface WidgetsCheckoutSummary extends Struct.ComponentSchema {
  collectionName: 'components_widgets_checkout_summaries';
  info: {
    displayName: 'CheckoutSummary';
  };
  attributes: {
    title: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'\u0417\u0430\u043A\u0430\u0437'>;
  };
}

export interface WidgetsCheckoutWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_checkout_widgets';
  info: {
    displayName: 'CheckoutWidget';
  };
  attributes: {
    emailPrefill: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'demo@nexus.local'>;
    payMethods: Schema.Attribute.JSON &
      Schema.Attribute.DefaultTo<['card', 'sbp']>;
  };
}

export interface WidgetsCtaStrip extends Struct.ComponentSchema {
  collectionName: 'components_widgets_cta_strips';
  info: {
    displayName: 'CtaStrip';
  };
  attributes: {
    ctaHref: Schema.Attribute.String;
    ctaLabel: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface WidgetsFaqWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_faq_widgets';
  info: {
    displayName: 'FaqWidget';
  };
  attributes: {
    items: Schema.Attribute.JSON;
    multiOpen: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<true>;
  };
}

export interface WidgetsFooterWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_footer_widgets';
  info: {
    displayName: 'FooterWidget';
  };
  attributes: {
    blurb: Schema.Attribute.Text;
    columns: Schema.Attribute.JSON;
  };
}

export interface WidgetsGenreMosaic extends Struct.ComponentSchema {
  collectionName: 'components_widgets_genre_mosaics';
  info: {
    displayName: 'GenreMosaic';
  };
  attributes: {
    hrefTemplate: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'/portal/catalog?genre=:id'>;
    title: Schema.Attribute.String;
  };
}

export interface WidgetsHeaderWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_header_widgets';
  info: {
    displayName: 'HeaderWidget';
  };
  attributes: {
    brandHref: Schema.Attribute.String & Schema.Attribute.DefaultTo<'/portal'>;
    brandMark: Schema.Attribute.String & Schema.Attribute.DefaultTo<'N'>;
    brandTagline: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'digital store'>;
    brandTitle: Schema.Attribute.String & Schema.Attribute.DefaultTo<'NEXUS'>;
    menuWidget: Schema.Attribute.Relation<
      'oneToOne',
      'api::widget-instance.widget-instance'
    >;
  };
}

export interface WidgetsHtmlWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_html_widgets';
  info: {
    displayName: 'HtmlWidget';
  };
  attributes: {
    content: Schema.Attribute.RichText;
  };
}

export interface WidgetsMenuWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_menu_widgets';
  info: {
    displayName: 'MenuWidget';
  };
  attributes: {
    menu: Schema.Attribute.JSON;
  };
}

export interface WidgetsProductList extends Struct.ComponentSchema {
  collectionName: 'components_widgets_product_lists';
  info: {
    displayName: 'ProductList';
  };
  attributes: {
    cardColSpan: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 12;
          min: 1;
        },
        number
      > &
      Schema.Attribute.DefaultTo<4>;
    limit: Schema.Attribute.Integer;
    pageSize: Schema.Attribute.Integer;
    showFilters: Schema.Attribute.Boolean;
    showSearch: Schema.Attribute.Boolean;
    showSort: Schema.Attribute.Boolean;
    source: Schema.Attribute.Enumeration<['featured', 'catalog']>;
    title: Schema.Attribute.String;
  };
}

export interface WidgetsProductWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_product_widgets';
  info: {
    displayName: 'ProductWidget';
  };
  attributes: {
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface WidgetsSplitter extends Struct.ComponentSchema {
  collectionName: 'components_widgets_splitters';
  info: {
    displayName: 'Splitter';
  };
  attributes: {
    value: Schema.Attribute.Enumeration<['px10', 'px20', 'px40']>;
  };
}

export interface WidgetsStepsWidget extends Struct.ComponentSchema {
  collectionName: 'components_widgets_steps_widgets';
  info: {
    displayName: 'StepsWidget';
  };
  attributes: {
    emoji: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'widgets.banner-widget': WidgetsBannerWidget;
      'widgets.breadcrumb-widget': WidgetsBreadcrumbWidget;
      'widgets.checkout-summary': WidgetsCheckoutSummary;
      'widgets.checkout-widget': WidgetsCheckoutWidget;
      'widgets.cta-strip': WidgetsCtaStrip;
      'widgets.faq-widget': WidgetsFaqWidget;
      'widgets.footer-widget': WidgetsFooterWidget;
      'widgets.genre-mosaic': WidgetsGenreMosaic;
      'widgets.header-widget': WidgetsHeaderWidget;
      'widgets.html-widget': WidgetsHtmlWidget;
      'widgets.menu-widget': WidgetsMenuWidget;
      'widgets.product-list': WidgetsProductList;
      'widgets.product-widget': WidgetsProductWidget;
      'widgets.splitter': WidgetsSplitter;
      'widgets.steps-widget': WidgetsStepsWidget;
    }
  }
}
