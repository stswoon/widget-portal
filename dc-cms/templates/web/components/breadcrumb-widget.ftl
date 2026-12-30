<#import "/templates/system/common/cms.ftl" as cms />
<nav class="nexus-widget nexus-breadcrumb">
  <@cms.renderRepeatGroup $field="items_o"; item, index>
    <@cms.a $model=item $field="label_s" $index=index href="${item.href_s!''}">${item.label_s!''}</@cms.a>
  </@cms.renderRepeatGroup>
</nav>
