<#import "/templates/system/common/cms.ftl" as cms />
<section class="nexus-widget nexus-steps">
  <@cms.span $field="emoji_s">${contentModel.emoji_s!''}</@cms.span>
  <@cms.h3 $field="title_s">${contentModel.title_s!''}</@cms.h3>
  <@cms.p $field="text_t">${contentModel.text_t!''}</@cms.p>
</section>
