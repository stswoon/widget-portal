import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  collectDescriptorUrls,
  contentTypeToWidgetName,
  mapItemJsonToPage,
  mapItemJsonToWidgetReference,
  mapPageDescriptor,
} from '../src/mapper/dc-mapper.js';

const fixturesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');

function loadFixture(name) {
  return JSON.parse(readFileSync(path.join(fixturesDir, name), 'utf8'));
}

describe('contentTypeToWidgetName', () => {
  it('maps /component/* to widgets.* and keeps product-list hyphen', () => {
    assert.equal(contentTypeToWidgetName('/component/banner-widget'), 'widgets.banner-widget');
    assert.equal(contentTypeToWidgetName('/component/product-list'), 'widgets.product-list');
    assert.equal(contentTypeToWidgetName('/component/menu-widget'), 'widgets.menu-widget');
  });
});

describe('mapItemJsonToPage (home flatten fixture)', () => {
  const page = mapItemJsonToPage(loadFixture('home-page.json'));

  it('sets urlPattern and skips Crafter system keys', () => {
    assert.equal(page.urlPattern, '/');
    assert.equal(page['content-type'], undefined);
    assert.equal(page.objectId, undefined);
    assert.equal(page.internalName, undefined);
  });

  it('maps header + nested menuWidget with populated widget[]', () => {
    assert.equal(page.headerWidget.name, 'nexus-header');
    assert.equal(page.headerWidget.colSpan, 12);
    assert.equal(
      page.headerWidget.documentId,
      '/site/components/widgets/nexus-header.xml'
    );
    assert.equal(page.headerWidget.widget[0].__component, 'widgets.header-widget');
    assert.equal(page.headerWidget.widget[0].name, undefined);
    assert.equal(page.headerWidget.widget[0].colSpan, undefined);
    assert.equal(page.headerWidget.widget[0].brandTitle, 'NEXUS');

    const menuWidget = page.headerWidget.widget[0].menuWidget;
    assert.equal(menuWidget.name, 'nexus-menu');
    assert.equal(menuWidget.widget[0].__component, 'widgets.menu-widget');
    assert.deepEqual(menuWidget.widget[0].menu, [
      { title: 'Главная', url: '/portal' },
      { title: 'Каталог', url: '/portal/catalog' },
      { title: 'Поддержка', url: '/portal/support' },
    ]);
  });

  it('maps footer columns.links repeating groups', () => {
    assert.equal(page.footerWidget.widget[0].__component, 'widgets.footer-widget');
    assert.equal(page.footerWidget.widget[0].columns[0].title, 'Магазин');
    assert.deepEqual(page.footerWidget.widget[0].columns[0].links, [
      { label: 'Каталог ключей', href: '/portal/catalog' },
      { label: 'Главная', href: '/portal' },
    ]);
  });

  it('maps contentZone order, __component names, and step colSpan numbers', () => {
    const names = page.contentZone.map((ref) => ref.name);
    assert.deepEqual(names, [
      'nexus-home-banner',
      'nexus-home-featured',
      'nexus-home-step-edition',
      'nexus-home-step-launcher',
      'nexus-home-step-activate',
      'nexus-support-faq',
    ]);

    assert.equal(page.contentZone[0].widget[0].__component, 'widgets.banner-widget');
    assert.equal(page.contentZone[0].widget[0].searchEnabled, true);
    assert.equal(page.contentZone[0].widget[0].title, 'Игра остаётся у тебя');

    assert.equal(page.contentZone[1].widget[0].__component, 'widgets.product-list');
    assert.equal(page.contentZone[1].widget[0].limit, 4);
    assert.equal(page.contentZone[1].widget[0].cardColSpan, 3);
    assert.equal(page.contentZone[1].widget[0].showSearch, false);
    assert.equal(page.contentZone[1].widget[0].showFilters, false);

    const steps = page.contentZone.slice(2, 5);
    for (const step of steps) {
      assert.equal(step.colSpan, 4);
      assert.equal(typeof step.colSpan, 'number');
      assert.equal(step.widget[0].__component, 'widgets.steps-widget');
      assert.equal(step.widget[0].colSpan, undefined);
    }
  });

  it('maps faq repeating group to items[{question,answer}]', () => {
    const faq = page.contentZone[5];
    assert.equal(faq.widget[0].__component, 'widgets.faq-widget');
    assert.equal(faq.widget[0].multiOpen, true);
    assert.deepEqual(faq.widget[0].items, [
      { question: 'Что такое цифровой ключ?', answer: 'Это код активации для лаунчера.' },
      {
        question: 'Как выбрать регион активации?',
        answer: 'Смотрите чип региона на карточке товара.',
      },
    ]);
  });
});

describe('mapPageDescriptor skips non-nexus / missing urlPattern', () => {
  it('returns null for /page/entry', () => {
    assert.equal(
      mapPageDescriptor({ 'content-type': '/page/entry', urlPattern_s: '/' }),
      null
    );
  });

  it('returns null without urlPattern_s', () => {
    assert.equal(mapPageDescriptor({ 'content-type': '/page/nexus' }), null);
  });
});

describe('mapItemJsonToWidgetReference', () => {
  it('maps productName_s to widget name and keeps instance name on the ref', () => {
    const ref = mapItemJsonToWidgetReference(loadFixture('product-widget.json'));
    assert.equal(ref.name, 'nexus-product-details');
    assert.equal(ref.colSpan, 12);
    assert.equal(ref.documentId, '/site/components/widgets/nexus-product-details.xml');
    assert.equal(ref.widget[0].__component, 'widgets.product-widget');
    assert.equal(ref.widget[0].name, ':id');
    assert.equal(ref.widget[0].productName, undefined);
    assert.equal(ref.widget[0].colSpan, undefined);
  });

  it('maps payMethods_o value_s rows to string array and colSpan 8', () => {
    const ref = mapItemJsonToWidgetReference(loadFixture('checkout-widget.json'));
    assert.equal(ref.name, 'nexus-checkout');
    assert.equal(ref.colSpan, 8);
    assert.equal(ref.widget[0].__component, 'widgets.checkout-widget');
    assert.equal(ref.widget[0].emailPrefill, 'demo@nexus.local');
    assert.deepEqual(ref.widget[0].payMethods, ['card', 'sbp']);
  });
});

describe('collectDescriptorUrls', () => {
  it('walks tree.json and skips level descriptors', () => {
    const urls = collectDescriptorUrls(loadFixture('website-tree.json'));
    assert.deepEqual(urls, [
      '/site/website/index.xml',
      '/site/website/catalog/index.xml',
      '/site/website/product/index.xml',
    ]);
  });
});
