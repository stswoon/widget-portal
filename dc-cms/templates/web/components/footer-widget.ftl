<#import "/templates/system/common/cms.ftl" as cms />
<footer class="nexus-widget nexus-footer">
  <@cms.p $field="blurb_t">${contentModel.blurb_t!''}</@cms.p>
  <@cms.renderRepeatGroup $field="columns_o"; column, cIndex>
    <section>
      <@cms.h3 $model=column $field="title_s" $index=cIndex>${column.title_s!''}</@cms.h3>
      <@cms.renderRepeatGroup $field="links_o" $model=column $fieldCarryover="columns_o" $indexCarryover="${cIndex}"; link, lIndex>
        <div><@cms.a $model=link $field="label_s" $index=lIndex href="${link.href_s!''}">${link.label_s!''}</@cms.a></div>
      </@cms.renderRepeatGroup>
    </section>
  </@cms.renderRepeatGroup>
</footer>
