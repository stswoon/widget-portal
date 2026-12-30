<#import "/templates/system/common/cms.ftl" as cms />
<section class="nexus-widget nexus-checkout">
  <p>email: <@cms.span $field="emailPrefill_s">${contentModel.emailPrefill_s!''}</@cms.span></p>
  <@cms.renderRepeatGroup $field="payMethods_o"; item, index>
    <@cms.span $model=item $field="value_s" $index=index>${item.value_s!''}</@cms.span>
  </@cms.renderRepeatGroup>
</section>
