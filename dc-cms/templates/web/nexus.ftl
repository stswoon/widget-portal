<#import "/templates/system/common/cms.ftl" as cms />

<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <title>${(contentModel['internal-name'])!contentModel.urlPattern_s!'NEXUS'}</title>
  <style>
    html, body { margin: 0; color: #1a1a1a; background: #f4f4f6; font-family: Manrope, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    .nexus-page { max-width: 960px; margin: 0 auto; padding: 24px 16px 64px; }
    .nexus-page header, .nexus-page footer, .nexus-widget { background: #fff; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; box-shadow: 0 1px 4px #00000014; }
    .nexus-widget h2, .nexus-widget h3 { margin: 0 0 8px; }
    .nexus-widget p { margin: 0 0 8px; color: #444; }
    nav a { margin-right: 12px; }
    .nexus-url { font-size: 12px; color: #888; margin-bottom: 16px; }
  </style>
  <@cms.head/>
</head>
<body>
<@cms.body_top/>
<div class="nexus-page">
  <p class="nexus-url"><@cms.span $field="urlPattern_s">${contentModel.urlPattern_s!''}</@cms.span></p>
  <@cms.renderComponentCollection $field="headerWidget_o" $model=contentModel />
  <@cms.renderComponentCollection $field="contentZone_o" $model=contentModel />
  <@cms.renderComponentCollection $field="footerWidget_o" $model=contentModel />
</div>
<@cms.body_bottom/>
</body>
</html>
