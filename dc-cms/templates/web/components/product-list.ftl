<#import "/templates/system/common/cms.ftl" as cms />
<section class="nexus-widget nexus-product-list">
  <@cms.h2 $field="title_s">${contentModel.title_s!''}</@cms.h2>
  <p>source: <@cms.span $field="source_s">${contentModel.source_s!''}</@cms.span></p>
</section>
