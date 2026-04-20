# -*- coding: utf-8 -*-
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK


ROOT = Path(__file__).resolve().parent
TEMPLATE_PATH = ROOT / "reference_template.docx"
OUTPUT_PATH = ROOT / "络盒平台项目的前端页面开发论文.docx"


def clear_document(doc: Document) -> None:
    body = doc.element.body
    for child in list(body):
        if child.tag.endswith("sectPr"):
            continue
        body.remove(child)


def add_page_break(doc: Document) -> None:
    paragraph = doc.add_paragraph()
    paragraph.add_run().add_break(WD_BREAK.PAGE)


def add_paragraph(
    doc: Document,
    text: str,
    style: str = "BodyText",
    align: WD_ALIGN_PARAGRAPH | None = None,
):
    paragraph = doc.add_paragraph(style=style)
    paragraph.add_run(text)
    if align is not None:
        paragraph.alignment = align
    return paragraph


def add_heading_1(doc: Document, text: str):
    return add_paragraph(doc, text, style="Heading1")


def add_heading_2(doc: Document, text: str):
    return add_paragraph(doc, text, style="Heading2")


def add_list_item(doc: Document, text: str):
    return add_paragraph(doc, text, style="ListParagraph")


def add_table_with_caption(doc: Document, caption: str, rows: list[list[str]]) -> None:
    add_paragraph(doc, caption, style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    table = doc.add_table(rows=len(rows), cols=len(rows[0]))
    table.style = "TableNormal"
    for row_index, row in enumerate(rows):
        for col_index, value in enumerate(row):
            table.cell(row_index, col_index).text = value


def build_front_matter(doc: Document) -> None:
    add_paragraph(doc, "络盒平台项目的前端页面开发", style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    add_paragraph(doc, "摘要", style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    add_paragraph(
        doc,
        "本课题以络盒平台项目为研究对象，结合工业监测与报警管理场景中信息分散、操作链路冗长、页面交互一致性不足等问题，完成了一套基于 Vue 3 的前端页面系统设计与实现。系统围绕报警台账、实时报警、历史报警、报警审计、实时数据管理以及统计分析大屏等核心业务展开，通过统一布局、模块化路由和组件复用方式，构建了适用于中后台业务系统的前端展示与交互框架。",
    )
    add_paragraph(
        doc,
        "在技术实现层面，系统采用 Vue 3、TypeScript 与 Vite 作为核心技术栈，以 Vue Router 实现页面导航与登录拦截，以 Pinia 实现全局状态管理与本地持久化，以 Element Plus 负责表单、表格、弹窗与消息反馈等通用界面能力，并结合 ECharts 完成报警统计分析与绩效总览等可视化页面开发。针对项目当前以前端原型为主、后端接口尚未完全接入的现实条件，系统通过 mock 数据与 localStorage 构建了接近真实业务流程的数据流转模式，从而验证了页面结构、业务流程、角色权限以及交互反馈的可行性。",
    )
    add_paragraph(
        doc,
        "论文从项目背景、技术选型、需求分析、系统设计、功能实现和测试验证等方面展开论述。结合项目代码可知，系统已经实现管理员与普通用户两类角色的差异化访问控制，管理员可以完成报警新增、审核、确认与处理等业务操作，普通用户则具备只读访问能力，并能够同步查看最新报警状态。实践结果表明，该系统在界面一致性、页面联动、权限控制和可维护性方面具有较好的工程价值，同时也为后续接入真实后端服务、细化权限模型与提升系统性能奠定了基础。",
    )
    add_paragraph(
        doc,
        "关键词：Vue 3；TypeScript；Pinia；Element Plus；ECharts；报警管理系统",
    )

    add_page_break(doc)
    add_paragraph(doc, "FRONT-END PAGE DEVELOPMENT", style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    add_paragraph(doc, "FOR THE LUOHE PLATFORM PROJECT", style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    add_paragraph(doc, "ABSTRACT", style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    add_paragraph(
        doc,
        "This thesis focuses on the front-end page development of the Luohe Platform project and addresses practical problems in industrial monitoring and alarm management scenarios, including scattered pages, insufficiently intuitive information presentation and inefficient interaction flow. A front-end management system based on Vue 3 is designed and implemented around major business modules such as alarm ledger, real-time alarms, historical alarms, alarm audit, real-time data management and statistical dashboards.",
    )
    add_paragraph(
        doc,
        "The system adopts Vue 3, TypeScript and Vite as the core technical stack. Vue Router is used to organize route navigation and login interception, Pinia is used to manage global state and local persistence, Element Plus is used to build form, table and dialog interactions, and ECharts is employed to visualize alarm statistics and performance indicators. Since the current project is a front-end prototype and the back-end services are not fully connected, mock data and localStorage are introduced to simulate business data flow and validate the feasibility of the interface architecture and interaction logic.",
    )
    add_paragraph(
        doc,
        "The paper elaborates the project from the aspects of background, technology selection, requirement analysis, system design, implementation and testing. The implemented code demonstrates differentiated permissions for administrator and normal user roles. Administrators can create, audit, confirm and process alarms, while normal users remain read-only and can still view synchronized alarm status. The final system proves effective in page consistency, maintainability and role-based interaction, and provides a practical front-end foundation for future back-end integration and performance optimization.",
    )
    add_paragraph(
        doc,
        "Key words: Vue 3; TypeScript; Pinia; Element Plus; ECharts; alarm management system",
    )

    add_page_break(doc)
    add_paragraph(doc, "目录", style="Normal", align=WD_ALIGN_PARAGRAPH.CENTER)
    toc_items = [
        "摘要",
        "ABSTRACT",
        "绪论",
        "系统相关理论与技术概述",
        "系统需求分析",
        "系统设计",
        "系统实现",
        "系统测试",
        "总结与展望",
        "参考文献",
    ]
    for item in toc_items:
        add_paragraph(doc, item, style="BodyText")
    add_page_break(doc)


def build_chapter_1(doc: Document) -> None:
    add_heading_1(doc, "绪论")

    add_heading_2(doc, "开发背景")
    add_paragraph(
        doc,
        "随着工业互联网、智能监测和数字化运营平台的持续发展，企业越来越依赖前端页面承担数据展示、过程控制和异常反馈等关键任务。尤其在报警管理业务中，前端不仅需要完成基础的数据呈现，还要承担角色识别、流程引导、状态切换、统计分析与结果追踪等多层次职责。如果页面结构不清晰、交互链条不闭环、权限控制粒度不足，便会直接影响报警信息的识别效率与处理准确率。",
    )
    add_paragraph(
        doc,
        "本项目来源于络盒平台的前端开发实践。该平台聚焦工业监测与报警业务，涉及实时报警列表、报警台账、历史报警、报警审计、统计分析大屏和绩效总览大屏等多类页面。用户在系统中需要快速查看报警状态、判断优先级、执行审核或处理操作，并同步观察不同模块之间的数据联动关系。因此，前端页面已不再是单纯的展示载体，而是业务流程闭环中的核心组成部分。",
    )
    add_paragraph(
        doc,
        "从项目代码可以看出，系统已经采用 Vue 3、TypeScript、Pinia、Element Plus、ECharts 等现代前端技术进行构建，具备较强的工程化特征。这使得本课题既具有业务层面的实际应用意义，也具有技术层面的研究价值。围绕该项目展开前端页面开发与总结，能够为类似中后台系统提供可参考的实现思路。",
    )

    add_heading_2(doc, "研究现状")
    add_paragraph(
        doc,
        "近年来，国内外中后台前端系统逐渐呈现出模块化、组件化、可视化和低耦合的发展趋势。Vue 3 依靠组合式 API、响应式系统和单文件组件机制，在企业级管理系统中得到广泛应用[1]。配合 TypeScript 的静态类型能力，可以在多人协作和复杂业务场景下有效降低维护成本[2]。Vite 依托原生 ES 模块和高效构建机制，逐渐成为新一代 Vue 工程的主流脚手架[7]。",
    )
    add_paragraph(
        doc,
        "在中后台业务开发领域，Element Plus 等组件库显著提高了表单、表格、弹窗和消息反馈等通用界面的开发效率[3]。与此同时，Pinia 已逐渐替代传统状态管理方案，成为 Vue 生态中的主流选择之一，其简洁的 API 与组合式开发风格高度契合[5]。在数据可视化方面，ECharts 由于图表种类丰富、配置灵活、社区成熟，已广泛应用于运维监控、生产统计和指标展示系统[8]。",
    )
    add_paragraph(
        doc,
        "虽然相关技术已经相对成熟，但在真实项目落地过程中仍存在一些共性问题。例如，前端工程往往容易出现路由组织不清、页面模块重复开发、权限控制只停留在菜单层、状态同步不稳定以及图表页面与业务页面割裂等情况。尤其在报警业务场景中，若前端没有建立起统一的数据存储与角色控制机制，便会导致不同页面之间状态不一致，影响系统的可用性与可信度。络盒平台项目的研究正是在这一背景下展开。",
    )

    add_heading_2(doc, "研究的意义")
    add_paragraph(
        doc,
        "从应用角度看，络盒平台项目前端页面开发能够为工业监测与报警管理提供一套具备完整页面链路的前端原型，实现报警信息的集中展示、审核处理、状态回溯和统计分析。该成果既可直接作为演示系统使用，也可为后续与真实后端接口对接提供前端基础，减少重复建设成本。",
    )
    add_paragraph(
        doc,
        "从技术角度看，本课题围绕 Vue 3、TypeScript、Pinia、Vue Router、Element Plus 与 ECharts 的综合应用展开，能够较好地体现现代前端工程在页面组织、状态管理、组件复用和权限控制方面的实践路径。课题通过真实项目代码验证了前端工程化方案在中后台业务中的适配性，具有较强的实践价值。",
    )
    add_paragraph(
        doc,
        "从个人能力培养角度看，本课题帮助开发者在真实项目中完成页面架构设计、需求拆解、交互实现、数据联动、问题排查和文档总结。特别是在管理员与普通用户的权限区分、报警流程控制以及本地持久化数据管理等方面，进一步提升了复杂前端项目的设计与实现能力。",
    )

    add_heading_2(doc, "研究目标与内容")
    add_paragraph(
        doc,
        "结合开题报告与当前项目代码，本课题的研究目标主要包括以下几个方面：",
    )
    add_list_item(doc, "构建统一的前端工程架构，完成登录页、首页、报警列表、历史报警、审计页面、配置页面和统计大屏等关键页面。")
    add_list_item(doc, "建立以 Vue Router 为核心的页面导航体系，并通过路由守卫完成登录拦截和基础访问控制。")
    add_list_item(doc, "使用 Pinia 构建全局状态管理方案，完成报警数据、审计数据与用户身份信息的持久化存储。")
    add_list_item(doc, "基于角色划分实现差异化权限控制，使管理员具备新增、审核、确认、处理等操作能力，普通用户仅保留查看能力。")
    add_list_item(doc, "借助 Element Plus 与 ECharts 提升页面交互效率和可视化表达能力，形成较完整的前端原型系统。")
    add_paragraph(
        doc,
        "围绕上述目标，论文重点分析系统需求、页面结构、状态模型、权限机制、功能实现与测试结果，并在结尾总结系统当前的不足与后续改进方向。",
    )

    add_heading_2(doc, "论文组织安排")
    add_paragraph(
        doc,
        "第一章为绪论，介绍课题背景、研究现状、研究意义以及论文组织结构。第二章对系统使用的相关理论与技术进行概述，重点说明 Vue 3、TypeScript、Pinia、Vue Router、Element Plus 和 ECharts 等技术基础。第三章结合项目场景进行需求分析，明确系统角色、业务模块和非功能需求。",
    )
    add_paragraph(
        doc,
        "第四章围绕系统架构、路由设计、状态管理、权限机制和页面模块划分展开系统设计。第五章根据项目代码说明具体功能实现过程，包括登录认证、实时报警、报警台账、报警审计与统计分析等模块。第六章从功能、权限、兼容性与性能等维度进行系统测试。第七章对全文进行总结，并给出后续展望。",
    )


def build_chapter_2(doc: Document) -> None:
    add_heading_1(doc, "系统相关理论与技术概述")
    add_paragraph(
        doc,
        "本章围绕络盒平台项目前端页面开发所依赖的核心技术展开说明。技术选型不仅决定开发效率，也会影响后续维护、功能扩展与团队协作成本。结合项目的 package.json 配置与代码结构，可以确认本系统已形成较明确的现代前端技术栈。",
    )

    add_heading_2(doc, "Vue 3 框架")
    add_paragraph(
        doc,
        "Vue 3 是当前主流的前端框架之一，具有轻量、渐进式和组件化等特点[1]。与 Vue 2 相比，Vue 3 在响应式实现、组合式 API、类型支持和工程扩展方面有明显改进。络盒平台项目中大量页面采用 `<script setup>` 语法组织逻辑，将视图结构与页面状态封装在单文件组件内部，能够有效提升可读性和维护性。",
    )
    add_paragraph(
        doc,
        "在本项目中，Vue 3 的响应式能力主要体现在页面搜索条件、弹窗状态、分页参数、图表数据切换以及全局状态订阅等方面。例如实时报警页面通过 `ref` 与 `computed` 构建筛选和分页逻辑，使界面在搜索、过滤与状态更新后能够及时响应。组合式开发模式也让业务逻辑更容易抽离和复用。",
    )

    add_heading_2(doc, "TypeScript 语言")
    add_paragraph(
        doc,
        "TypeScript 在 JavaScript 的基础上加入了静态类型系统，有助于提升复杂项目的可维护性和稳定性[2]。前端业务一旦涉及多角色、多数据结构和多页面联动，若完全依赖弱类型语言，便容易在重构或联调时出现字段不一致、函数参数误用和状态更新异常等问题。",
    )
    add_paragraph(
        doc,
        "本项目中的用户角色、报警级别、报警状态、审计状态以及表单数据结构均使用 TypeScript 类型定义。例如 `auth.ts` 中定义了 `UserRole` 与 `AuthUser` 类型，`alarmAudit.ts` 中定义了 `AuditItem` 结构，`realTimeAlarm.ts` 中定义了 `RealTimeAlarmItem` 与创建载荷类型。这种显式建模方式有利于页面开发阶段快速识别数据边界和业务约束。",
    )

    add_heading_2(doc, "Vite 构建工具")
    add_paragraph(
        doc,
        "Vite 是面向现代浏览器的前端构建工具，利用原生 ES 模块提升开发环境下的冷启动速度，并通过 Rollup 完成生产构建[7]。相比传统打包方案，Vite 在 Vue 3 项目中的集成更直接，能够明显缩短页面调试反馈时间。",
    )
    add_paragraph(
        doc,
        "从项目配置可以看出，系统基于 `vite`、`@vitejs/plugin-vue` 与 TypeScript 生态搭建开发环境，并通过 `build`、`type-check`、`lint` 和 `format` 等脚本形成基础工程规范。该构建方案为后续页面扩展、组件拆分和性能优化提供了稳定支撑。",
    )

    add_heading_2(doc, "Vue Router 与 Pinia")
    add_paragraph(
        doc,
        "Vue Router 负责单页应用中的导航组织与页面切换，是中后台系统实现分模块管理的基础[6]。本项目路由文件中定义了登录页、首页、报警审计、实时数据、报警数据、统计大屏和绩效总览等多个入口，同时通过 `beforeEach` 守卫实现登录校验。这一设计保证了未登录用户无法直接访问业务页面，也避免了登录后再次进入登录页的无效跳转。",
    )
    add_paragraph(
        doc,
        "Pinia 用于全局状态管理，在组合式 API 项目中具有更简洁的使用方式[5]。项目中使用 `auth`、`alarmAudit` 与 `realTimeAlarm` 三类状态仓库分别维护用户信息、报警审计记录和实时报警记录，并通过 localStorage 实现本地持久化。借助 Pinia，系统能够在多个页面之间共享报警状态，使管理员在一个页面上的处理结果可以被其他页面和其他角色实时感知。",
    )

    add_heading_2(doc, "Element Plus 与 ECharts")
    add_paragraph(
        doc,
        "Element Plus 是适用于 Vue 3 的组件库，提供了表单、输入框、按钮、表格、弹窗、分页和消息提示等常用组件[3]。本项目几乎所有业务页都基于 Element Plus 构建交互界面，例如登录表单、报警列表、审核操作弹窗、分页器与树形选择器等。组件库的统一接入使系统界面风格更一致，也减少了重复编写基础控件的工作量。",
    )
    add_paragraph(
        doc,
        "ECharts 是本项目实现统计分析与大屏展示的核心图表工具[8]。从代码可见，报警统计分析页面采用柱状图、折线图、饼图、反向柱状图等多种图表形式对报警次数、报警趋势、类型分布和瞬时报警位号等内容进行展示；绩效总览大屏则通过图表与指标卡组合呈现系统健康度、报警 TOP10 与优先级分布。这说明系统不仅具备业务操作能力，也具备数据可视化分析能力。",
    )

    add_heading_2(doc, "B/S 架构与模块化前端设计")
    add_paragraph(
        doc,
        "络盒平台项目采用典型的 B/S 架构，即浏览器作为主要客户端载体，前端页面通过路由、状态管理和接口封装承担交互逻辑与界面组织职责。该模式降低了部署成本，便于后续版本迭代与跨终端访问。在当前原型阶段，系统通过本地 mock 数据与持久化仓库模拟服务端行为，使前端能够在缺少完整后端接口的情况下独立完成页面开发与交互验证。",
    )
    add_paragraph(
        doc,
        "模块化前端设计强调页面按业务分区、组件按职责封装、状态按领域管理。络盒平台项目的目录结构已经体现出较清晰的模块边界，例如 `views` 下按照 `alarmAduit`、`alarmData`、`realTimeData` 和大屏页面拆分，`stores` 下按照业务状态划分。这种组织方式能够降低不同页面之间的耦合度，并为后续扩展提供稳定骨架。",
    )


def build_chapter_3(doc: Document) -> None:
    add_heading_1(doc, "系统需求分析")
    add_paragraph(
        doc,
        "需求分析是系统设计与实现的前提。络盒平台项目前端页面的核心任务并不是简单地把数据展示到页面上，而是要面向报警业务流程构建可查询、可查看、可处理、可追踪、可分析的统一交互界面。本章结合开题报告、摘要与项目代码，对系统需求进行归纳。",
    )

    add_heading_2(doc, "业务场景概述")
    add_paragraph(
        doc,
        "系统服务于工业监测与报警管理场景。前端页面需要围绕实时报警、报警台账、历史报警、报警审计和统计看板等模块组织业务流，使用户能够在统一入口下完成查看、检索、审核、确认、处理和分析等操作。由于业务涉及多个角色，因此系统必须支持数据共享和权限区分，保证不同用户在同一业务链路中看到一致而受控的信息。",
    )
    add_paragraph(
        doc,
        "从当前项目实现来看，平台首页承担入口导航与总体概览功能，业务页承担列表展示与操作处理功能，大屏页面承担统计展示功能。由此可以确定，系统的需求既包括页面维度的展示需求，也包括流程维度的联动需求。",
    )

    add_heading_2(doc, "用户角色与权限需求")
    add_paragraph(
        doc,
        "项目当前定义了管理员和普通用户两类角色。管理员需要执行报警新增、审核、确认和处理等操作；普通用户只需查看结果和状态变化，不具备修改数据的权限。这样的设计符合报警业务中的职责分离原则，也有助于减少误操作风险。",
    )
    add_table_with_caption(
        doc,
        "表 3-1 系统角色与权限需求",
        [
            ["角色", "主要职责", "核心权限"],
            ["admin", "负责报警新增、审核、确认、处理和页面管理", "登录、查看、搜索、新增、通过/驳回、确认、处理、批量确认"],
            ["user", "负责查看报警与运行状态", "登录、查看、搜索、打印，不可修改数据"],
        ],
    )
    add_paragraph(
        doc,
        "结合代码实现可知，系统通过 `auth` 状态仓库维护 `admin` 与 `user` 身份信息，并在界面层通过 `isAdmin` 计算属性控制按钮显示与操作入口。该需求直接决定了后续的状态管理方式与页面权限设计。",
    )

    add_heading_2(doc, "功能需求分析")
    add_paragraph(
        doc,
        "根据项目模块划分，系统的功能需求可以概括为登录认证、首页总览、报警业务管理、实时数据管理和统计分析五大类。其中报警业务管理是系统重点，包括实时报警列表、实时报警台账、报警总台账、历史报警和报警审计等页面。这些页面既要支持查询与查看，也要承接新增、确认、处理与审核等关键业务动作。",
    )
    add_table_with_caption(
        doc,
        "表 3-2 主要功能需求汇总",
        [
            ["模块", "功能说明"],
            ["登录认证", "完成账号密码校验、登录状态持久化和路由拦截"],
            ["首页总览", "集中展示系统概况、快捷入口与最近活动"],
            ["实时报警", "支持搜索、打印、查看、新增、确认、处理和批量确认"],
            ["报警台账/历史报警", "支持查询、查看与状态追踪，体现处理结果沉淀"],
            ["报警审计", "支持管理员通过、驳回与批量审核，普通用户只读"],
            ["统计分析", "通过图表展示报警数量、趋势、类型分布与绩效指标"],
        ],
    )
    add_paragraph(
        doc,
        "此外，系统还要求各个模块之间保持数据联动。例如，管理员在报警审计页面完成通过或驳回后，普通用户应能在相应列表中看到最新状态；管理员在实时报警页面新增或处理报警后，其他相关页面也应反映变化。这一需求要求系统建立统一的数据存储机制。",
    )

    add_heading_2(doc, "非功能需求分析")
    add_paragraph(
        doc,
        "除业务功能外，系统还需要满足一定的非功能要求。首先是可用性要求，页面应具有清晰的层次结构、统一的交互反馈和稳定的表格展示方式。其次是性能要求，在首屏进入、页面切换、搜索筛选和图表加载过程中应保持较流畅的体验。再次是兼容性要求，系统需要适配 Chrome、Firefox 和 Edge 等主流浏览器，并在常见显示分辨率下保持较好的布局一致性。",
    )
    add_paragraph(
        doc,
        "从可维护性角度看，系统应采用清晰的目录结构、统一的类型定义和模块化状态管理方式，降低后期功能扩展的复杂度。由于项目当前仍以前端原型为主，还需要具备较强的可扩展性，以便未来对接真实接口时仅需替换数据来源而不必重构整体页面结构。",
    )

    add_heading_2(doc, "可行性分析")
    add_paragraph(
        doc,
        "在技术可行性方面，Vue 3、TypeScript、Pinia、Element Plus 和 ECharts 已形成较成熟的生态，能够满足本项目中的列表展示、状态管理、角色控制、统计图表和工程构建需求。项目现有代码已证明技术路线是可行的。",
    )
    add_paragraph(
        doc,
        "在实施可行性方面，项目采用前后端分离思路，当前阶段通过本地 mock 数据与 localStorage 持久化实现业务流程模拟，能够在缺少完整后端服务时先完成前端页面开发与交互验证。该方式降低了开发阻塞风险，也便于逐步迭代系统。综合分析可知，本课题在时间、技术和实现路径上均具有可行性。",
    )


def build_chapter_4(doc: Document) -> None:
    add_heading_1(doc, "系统设计")
    add_paragraph(
        doc,
        "在完成需求分析后，需要对系统的整体结构、页面关系、状态流转与权限机制进行系统化设计。络盒平台项目前端页面设计遵循“统一布局、业务分层、状态集中、权限前置”的原则，以保证复杂页面之间的协同性与可维护性。",
    )

    add_heading_2(doc, "系统总体架构设计")
    add_paragraph(
        doc,
        "系统总体架构采用前端单页应用结构。底层以 Vue 3 单文件组件为基本单元，上层由路由系统组织页面导航，中间通过 Pinia 管理跨页面共享状态，并借助 localStorage 完成原型阶段的数据持久化。界面层统一接入 Element Plus，图表与大屏部分使用 ECharts 进行数据表达。这样形成了“视图层 + 路由层 + 状态层 + 持久化层”的前端架构。",
    )
    add_paragraph(
        doc,
        "这一设计能够满足中后台系统的典型需求：普通页面关注列表和表单交互，大屏页面关注视觉表达与数据概览，而全局状态层负责在这些页面之间共享业务数据。相较于将状态分散在各个页面内部的方式，该设计更便于控制角色权限与模块联动。",
    )

    add_heading_2(doc, "路由与页面结构设计")
    add_paragraph(
        doc,
        "从路由配置可见，系统采用以 `MainLayout` 为主体的嵌套路由方案，将首页、报警审计、实时数据与报警数据页面统一放入主框架中，同时将统计分析大屏和绩效总览大屏作为独立入口页面。此类设计既保证了常规管理页面的导航一致性，也能为大屏页面保留更自由的视觉布局空间。",
    )
    add_table_with_caption(
        doc,
        "表 4-1 主要页面与路由映射关系",
        [
            ["页面模块", "代表路由", "说明"],
            ["登录页", "/login", "完成账号校验与登录入口展示"],
            ["首页总览", "/home", "集中展示系统概况与快捷操作"],
            ["报警审计", "/alarmAduit/alarmAduit", "管理员审核、普通用户只读"],
            ["实时报警", "/alarmData/realTimeAlarm", "实时报警查看、确认、处理与新增"],
            ["实时报警台账", "/alarmData/realTimeAlarmLedger", "查看与处理实时报警沉淀数据"],
            ["报警总台账", "/alarmData/alarmLedger", "汇总展示报警记录与状态"],
            ["历史报警", "/alarmData/historyAlarm", "沉淀历史处理记录与统计信息"],
            ["统计分析大屏", "/alarmStatisticalAnalysisScreen", "展示报警次数、趋势与分布"],
        ],
    )
    add_paragraph(
        doc,
        "路由守卫在系统设计中承担前置安全控制职责。若用户未登录，则访问业务页面时会被重定向到登录页；若用户已登录，再访问登录页则会跳转到首页。这一机制保证了页面访问链路的闭环，也提升了系统使用体验。",
    )

    add_heading_2(doc, "状态管理与数据模型设计")
    add_paragraph(
        doc,
        "系统状态管理以业务领域进行拆分。`auth` 仓库存储当前用户身份与角色信息，用于判断登录状态和界面权限；`alarmAudit` 仓库存储报警审计记录，负责通过、驳回与批量审核逻辑；`realTimeAlarm` 仓库存储实时报警记录，负责新增、确认、处理、批量确认和统计数据计算。分领域建模的优势在于边界清晰、逻辑集中，便于后续扩展更多业务仓库。",
    )
    add_table_with_caption(
        doc,
        "表 4-2 状态仓库职责划分",
        [
            ["状态仓库", "核心数据", "主要职责"],
            ["auth", "当前用户、角色、显示名称", "登录、退出、身份持久化、权限判断"],
            ["alarmAudit", "审计记录、审核状态、审核人、审核意见", "通过、驳回、批量审核、记录创建"],
            ["realTimeAlarm", "报警记录、报警级别、状态、时间、描述", "新增、确认、处理、批量确认、统计计算"],
        ],
    )
    add_paragraph(
        doc,
        "在数据结构设计中，系统为报警记录、审计记录和用户信息建立了明确的字段模型。这样可以使页面在读取和写入数据时拥有统一的数据接口，也便于将来用真实接口返回值替代本地存储数据。对于原型阶段而言，本地持久化足以支撑跨页面和跨角色的状态同步。",
    )

    add_heading_2(doc, "权限控制设计")
    add_paragraph(
        doc,
        "权限控制是本项目设计中的关键环节。系统采用“登录拦截 + 角色判断 + 视图限制 + 操作校验”的组合方案：首先通过路由守卫限制未登录访问；其次通过身份仓库中的 `isAdmin` 计算属性在页面层判断角色；再次通过条件渲染控制按钮、弹窗和批量操作入口；最后在提交操作时再次校验角色，避免仅靠界面隐藏造成的风险。",
    )
    add_paragraph(
        doc,
        "这种设计尤其适用于报警审计与实时报警场景。例如，在实时报警页面中，管理员可以新增、确认和处理报警，普通用户只保留查看、搜索与打印能力；在报警审计页面中，管理员可以执行通过与驳回操作，而普通用户只能查看审核状态。前后两次角色判断能够在一定程度上提高前端侧权限控制的可靠性。",
    )

    add_heading_2(doc, "页面交互与可视化设计")
    add_paragraph(
        doc,
        "在交互设计方面，系统遵循信息分层展示原则。列表页通常由标题区域、搜索过滤区、操作按钮区、表格区与分页区组成，保证用户可以快速完成数据筛选与后续操作。详情展示使用弹窗或独立页面完成，避免频繁切换打断业务流程。成功、失败与警告类反馈通过 Element Plus 的消息提示组件即时返回，增强交互可感知性。",
    )
    add_paragraph(
        doc,
        "在可视化设计方面，统计分析大屏与绩效总览页面采用多图表组合布局，以柱状图、折线图、饼图和指标卡呈现报警数量、趋势、级别结构、健康评分和热点位号等信息。大屏页面与业务列表页的设计目标不同：前者强调整体态势与视觉冲击，后者强调操作效率与信息准确性。通过这种分层设计，系统同时兼顾了业务处理与态势感知两类需求。",
    )


def build_chapter_5(doc: Document) -> None:
    add_heading_1(doc, "系统实现")
    add_paragraph(
        doc,
        "本章结合项目现有代码，对系统关键页面与核心功能的实现过程进行说明。由于本系统目前属于以前端为主的原型项目，因此重点在于页面组织、交互逻辑、状态联动与角色控制的具体实现方式，而非后端接口细节。",
    )

    add_heading_2(doc, "登录认证功能实现")
    add_paragraph(
        doc,
        "登录模块位于 `views/login` 目录下，基于 Element Plus 表单组件完成用户名和密码输入、字段校验、回车提交、演示账号填充和登录反馈等功能。页面在用户交互层面提供了输入提示、按钮状态、成功与失败消息反馈，从而提升了系统入口的完整性。",
    )
    add_paragraph(
        doc,
        "认证逻辑由 `auth` 仓库负责。系统预置 `admin` 与 `user` 两类演示账号，并使用统一密码完成基础校验。登录成功后，用户对象会写入 localStorage，同时生成 `isLoggedIn` 与 `isAdmin` 等计算状态。路由守卫据此判断是否允许进入业务页面，实现了较完整的登录闭环。虽然该实现尚未接入真实令牌机制，但已足以支撑原型阶段的角色验证需求。",
    )

    add_heading_2(doc, "首页总览页面实现")
    add_paragraph(
        doc,
        "首页总览页面承担系统入口与信息整合作用。页面包含系统运行概况、快捷操作入口、最近活动和系统状态等内容，并通过按钮直接跳转到实时数据、报警列表和统计页面。该页面不仅增强了系统的整体感，也让用户在进入平台后能够迅速定位高频操作入口。",
    )
    add_paragraph(
        doc,
        "从实现方式上看，首页使用多个信息卡片和表格组合呈现关键指标，利用简洁的数据结构组织展示内容。该设计说明系统在普通业务页面中不仅关注表格操作，也兼顾了概览信息的表达需求。",
    )

    add_heading_2(doc, "实时报警与报警台账实现")
    add_paragraph(
        doc,
        "实时报警模块是系统最核心的业务模块之一。该模块提供搜索、级别筛选、状态筛选、刷新、打印、查看详情、新增报警、确认报警、处理报警和批量确认等功能。页面通过 `computed` 构建过滤后数据与分页结果，使用户能够快速对大量报警进行检索与定位。",
    )
    add_paragraph(
        doc,
        "与实时报警列表相配套的还有实时报警台账和报警总台账页面。三者共享 `realTimeAlarm` 状态仓库，因此管理员在任意一个页面新增或修改报警状态后，其他页面能够同步反映变化。这种“统一仓库 + 多页面消费”的模式解决了多页面状态不一致的问题，也为系统后续扩展更多报警视图提供了基础。",
    )
    add_paragraph(
        doc,
        "在新增报警功能实现中，管理员通过弹窗录入报警名称、设备名称、数据点、当前值、报警级别和描述等字段，提交后由状态仓库生成新记录并自动赋予默认状态与创建时间。普通用户则看不到新增按钮，也无法触发新增逻辑。该实现与业务角色职责保持一致。",
    )

    add_heading_2(doc, "报警审计功能实现")
    add_paragraph(
        doc,
        "报警审计模块主要服务于审核流程控制。系统通过 `alarmAudit` 仓库存储待审核、已通过和已驳回的记录，并为每一条记录维护申请人、申请时间、审核人、审核时间和审核意见等字段。管理员在页面上可以执行通过、驳回和批量审核操作，普通用户则只保留查看能力。",
    )
    add_paragraph(
        doc,
        "审核结果写入状态仓库后会持久化到 localStorage，使不同角色在重新登录后仍然能看到一致的处理结果。这一实现虽然不依赖真实后端接口，但在前端原型阶段已经完整模拟了审核业务的基本闭环。结合前面实现的角色控制机制，系统确保了普通用户不会误触审核功能。",
    )

    add_heading_2(doc, "历史报警与状态追踪实现")
    add_paragraph(
        doc,
        "历史报警页面的主要作用是沉淀报警处理结果，为后续分析提供依据。页面展示历史告警列表、统计卡片以及处理时长等信息。为了保证统计结果可用，项目对本地缓存中的历史数据进行了结构规范化处理，并在平均处理时长计算中加入数值兜底逻辑，避免旧缓存或异常字段导致页面显示 `NaN`。",
    )
    add_paragraph(
        doc,
        "这一实现表明，前端页面开发不仅要完成界面搭建，还要处理数据兼容、状态校验和异常回退问题。对历史数据进行清洗和兜底，是保证统计页面稳定运行的重要措施。",
    )

    add_heading_2(doc, "统计分析与绩效总览实现")
    add_paragraph(
        doc,
        "统计分析大屏通过多个图表组件组合展示报警次数、报警趋势、类型分布、滋扰报警数量和位号排名等内容。各图表组件分别封装为独立的 Vue 组件，在 `onMounted` 生命周期中初始化 ECharts 实例，并根据传入数据设置图表配置。区域切换与时间筛选则通过页面级状态控制不同图表的联动刷新。",
    )
    add_paragraph(
        doc,
        "绩效总览大屏在此基础上进一步整合系统健康度、报警 TOP10、优先级分布、发生速率和泛滥记录等指标，形成综合态势感知页面。该页面还实现了时间显示、自动轮播和全屏切换等增强功能，说明项目已具备一定的大屏交互设计能力。统计页面与业务页面之间相互补充，使系统既能“处理问题”，也能“观察趋势”。",
    )

    add_heading_2(doc, "前端工程优化实现")
    add_paragraph(
        doc,
        "在工程组织上，项目采用目录分层、组件拆分和状态集中管理的方式控制复杂度。页面级功能放在 `views` 中，跨页面状态存放在 `stores` 中，布局组件和公共资源进行集中管理。这样既提高了代码可读性，也降低了多人协作时的冲突概率。",
    )
    add_paragraph(
        doc,
        "在交互细节上，系统实现了搜索清空、按钮禁用、只读提示、表单校验、批量操作和消息反馈等机制，增强了页面的完整性。在数据层面，系统通过 localStorage 完成原型阶段的数据持久化，使角色切换、页面刷新与再次登录后仍能保留业务状态。实践表明，这种方案适合作为真实接口接入前的过渡实现。",
    )


def build_chapter_6(doc: Document) -> None:
    add_heading_1(doc, "系统测试")
    add_paragraph(
        doc,
        "系统测试的目的在于验证前端页面功能是否完整、角色权限是否准确、页面交互是否稳定以及主要模块之间的数据联动是否符合预期。由于本项目以前端原型实现为主，因此测试重点放在界面功能、状态同步、权限限制和浏览器兼容性等方面。",
    )

    add_heading_2(doc, "测试环境")
    add_paragraph(
        doc,
        "测试环境基于 Windows 桌面开发环境，前端项目使用 Node.js 与 Vite 启动，主要在 Chrome 和 Edge 浏览器中进行验证。测试数据使用项目内置 mock 数据与 localStorage 持久化记录，便于重复执行登录、搜索、审核、确认和新增等操作。",
    )

    add_heading_2(doc, "功能测试")
    add_paragraph(
        doc,
        "功能测试主要覆盖登录、搜索、查看、分页、新增、审核、确认、处理、批量操作和图表展示等内容。测试结果表明，系统能够在管理员账号下完成报警创建、审核、确认和处理等操作，在普通用户账号下则只能执行查看、搜索和打印操作，符合预期设计。",
    )
    add_table_with_caption(
        doc,
        "表 6-1 关键功能测试用例",
        [
            ["测试项", "测试步骤", "预期结果"],
            ["登录校验", "输入 admin/user 与密码 123456 登录", "成功进入首页并保存登录状态"],
            ["路由拦截", "未登录直接访问业务页", "自动跳转到登录页"],
            ["报警新增", "admin 在实时报警页新增一条报警", "新增成功并在相关页面同步显示"],
            ["报警处理", "admin 对未处理报警执行确认或处理", "状态更新成功并持久化保存"],
            ["审计只读", "user 进入报警审计页", "仅可查看，无法通过或驳回"],
        ],
    )

    add_heading_2(doc, "权限测试")
    add_paragraph(
        doc,
        "权限测试重点验证管理员与普通用户的功能边界。在实时报警、实时报警台账、报警总台账和报警审计等页面中，系统通过按钮显示控制和逻辑校验双重方式限制普通用户操作。测试结果显示，普通用户登录后看不到新增、确认、处理、通过和驳回等按钮，即使触发相关方法也会收到权限不足提示，说明权限策略在视图层和逻辑层均已生效。",
    )
    add_paragraph(
        doc,
        "另外，管理员在页面中对报警记录进行新增、确认、处理或审核后，切换到普通用户重新登录仍能看到更新后的状态。这说明基于 Pinia 与 localStorage 的状态共享和持久化方案能够满足当前阶段的权限同步需求。",
    )

    add_heading_2(doc, "兼容性与性能测试")
    add_paragraph(
        doc,
        "兼容性测试主要关注 Chrome 与 Edge 浏览器下的界面展示和交互表现。实际验证中，系统的登录页、首页、表格页与大屏页面均能正常加载，Element Plus 组件表现稳定，ECharts 图表能够正确渲染。由于系统部分页面采用了较强的视觉样式与大屏布局，因此在桌面端分辨率下效果更佳，但整体页面结构仍具备基本的响应式能力。",
    )
    add_paragraph(
        doc,
        "性能方面，得益于 Vite 的开发构建效率与 Vue 3 的响应式机制，页面切换与常规搜索操作表现流畅。由于系统当前仍使用本地数据，尚未引入真实接口延迟，因此网络层性能尚未充分验证。总体来看，当前原型系统已经能够满足课程设计和前端开发验证需求。",
    )

    add_heading_2(doc, "测试结果分析")
    add_paragraph(
        doc,
        "综合功能、权限与兼容性测试结果可知，络盒平台项目前端页面开发已经完成了主要目标：一是实现了多模块页面的统一组织；二是建立了基础的角色权限控制；三是保证了跨页面数据联动；四是完成了统计可视化展示。与此同时，测试也暴露出系统仍存在一些待完善问题，例如真实后端接口未接入、异常处理深度不足以及部分统计数据仍然基于模拟值生成。",
    )
    add_paragraph(
        doc,
        "因此，当前系统可以认为已经达到前端原型和课程设计层面的预期要求，但若要进一步进入生产场景，还需在接口安全、权限粒度、缓存策略、异常监控和多端适配方面持续优化。",
    )


def build_chapter_7(doc: Document) -> None:
    add_heading_1(doc, "总结与展望")
    add_paragraph(
        doc,
        "本文围绕络盒平台项目的前端页面开发展开研究与实现，结合开题报告、摘要与项目代码，对系统背景、技术方案、需求分析、系统设计、功能实现和测试结果进行了系统总结。研究表明，基于 Vue 3、TypeScript、Pinia、Element Plus 与 ECharts 的技术组合，能够较好地满足工业监测与报警管理类中后台系统的前端开发需求。",
    )
    add_paragraph(
        doc,
        "从实现结果看，系统已经完成登录认证、首页总览、实时报警、报警台账、历史报警、报警审计、统计分析大屏和绩效总览等主要页面开发，形成了较完整的前端业务原型。特别是在管理员与普通用户的差异化权限控制、报警状态跨页面同步以及图表化统计表达方面，项目已体现出较好的工程实践价值。",
    )
    add_paragraph(
        doc,
        "与此同时，项目也存在一定局限。首先，当前系统主要依赖 mock 数据与 localStorage 进行业务模拟，尚未完成与真实后端服务的全面对接。其次，权限控制仍以页面级和角色级区分为主，缺少更细粒度的资源授权模型。再次，部分统计指标仍为前端计算或模拟结果，尚未建立真实的数据汇聚与分析链路。",
    )
    add_paragraph(
        doc,
        "未来的改进方向主要包括以下几个方面：其一，接入真实后端接口和鉴权令牌机制，完成从前端原型到完整业务系统的过渡；其二，完善权限控制模型，将菜单权限、按钮权限和数据权限结合起来；其三，增强异常处理、日志追踪和接口重试机制，提升系统可靠性；其四，继续优化图表大屏的自适应能力和数据刷新策略，增强系统的实时分析能力。通过这些工作，络盒平台项目将能够向更成熟、更稳定和更贴近真实业务场景的方向持续演进。",
    )


def build_references(doc: Document) -> None:
    add_heading_1(doc, "参考文献")
    references = [
        "[1] 尤雨溪. Vue 3 官方文档[EB/OL]. https://cn.vuejs.org/.",
        "[2] 李松峰译. TypeScript 编程实战[M]. 北京: 人民邮电出版社, 2021.",
        "[3] Element Plus 核心开发团队. Element Plus 组件库开发与实战[M]. 北京: 清华大学出版社, 2022.",
        "[4] 王红元. 前端工程化：Vue+TypeScript 实战[M]. 北京: 机械工业出版社, 2023.",
        "[5] Pinia Team. Pinia Documentation[EB/OL]. https://pinia.vuejs.org/.",
        "[6] Vue Router Team. Vue Router Documentation[EB/OL]. https://router.vuejs.org/.",
        "[7] Vite Team. Vite Documentation[EB/OL]. https://vite.dev/.",
        "[8] Apache Software Foundation. Apache ECharts Documentation[EB/OL]. https://echarts.apache.org/.",
        "[9] 邹琼俊. Vue3.x+TypeScript 实践指南[M]. 北京: 北京航空航天大学出版社.",
        "[10] 孙敏, 代智勇, 米峰南. Web 前端开发与交互技术[M]. 北京: 文化发展出版社.",
        "[11] 张书波, 袁章洁, 刘杰. Vue.js 前端开发基础与实战教程[M]. 成都: 西南交通大学出版社.",
        "[12] 崔妍妍, 姚颖筠, 杨嘉. Vue.js 前端框架开发实战[M]. 成都: 电子科技大学出版社.",
    ]
    for item in references:
        add_paragraph(doc, item, style="BodyText")


def main() -> None:
    doc = Document(str(TEMPLATE_PATH))
    clear_document(doc)
    build_front_matter(doc)
    build_chapter_1(doc)
    build_chapter_2(doc)
    build_chapter_3(doc)
    build_chapter_4(doc)
    build_chapter_5(doc)
    build_chapter_6(doc)
    build_chapter_7(doc)
    build_references(doc)
    doc.save(str(OUTPUT_PATH))
    print(OUTPUT_PATH)


if __name__ == "__main__":
    main()
