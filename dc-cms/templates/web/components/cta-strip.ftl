<#import "/templates/system/common/cms.ftl" as cms />
<section class="nexus-widget nexus-cta">
  <@cms.h2 $field="title_s">${contentModel.title_s!''}</@cms.h2>
  <@cms.p $field="text_t">${contentModel.text_t!''}</@cms.p>
  <@cms.a $field="ctaLabel_s" href="${contentModel.ctaHref_s!''}">${contentModel.ctaLabel_s!''}</@cms.a>
</section>
