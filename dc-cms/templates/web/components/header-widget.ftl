<#import "/templates/system/common/cms.ftl" as cms />
<header class="nexus-widget nexus-header">
  <@cms.span $field="brandMark_s">${contentModel.brandMark_s!''}</@cms.span>
  <@cms.strong $field="brandTitle_s">${contentModel.brandTitle_s!''}</@cms.strong>
  <@cms.span $field="brandTagline_s">${contentModel.brandTagline_s!''}</@cms.span>
  <@cms.renderComponentCollection $field="menuWidget_o" $model=contentModel />
</header>
