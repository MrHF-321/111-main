<template>
	<div class="main">
		<div class="title">
			<div class="line"></div>
			<span>图表标题</span>
			<img src="@/assets/screen/Instructions.png" alt="" />
		</div>
		<div class="body">
			<div class="border"></div>
			<div class="static-content">
				<!-- 静态内容 -->
			</div>
		</div>
	</div>
</template>

<style scoped lang="scss">
.main {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	gap: 8px;
	.title {
		height: 28px;
		font-size: 13px;
		font-weight: 800;
		text-align: left;
		color: #55d5ff;
		display: flex;
		align-items: center;
		gap: 8px;
		background: linear-gradient(
			90deg,
			rgba(48, 40, 227, 0.1),
			rgba(22, 71, 155, 0.48) 48%,
			rgba(22, 70, 155, 0.49) 49%,
			rgba(11, 12, 123, 0)
		);
		.line {
			width: 4px;
			height: 20px;
			background: #55d5ff;
			border-radius: 0px 4px 4px 0px;
		}
		img {
			margin-left: auto;
			margin-right: 8px;
			width: 14px;
			height: 14px;
		}
	}
	.body {
		height: 182px;
		width: 100%;
		background: #06143b;
		border: 1px solid #042b48;
		position: relative;
		border-radius: 6px;
		.border {
			position: absolute;
			width: 40px;
			height: 6px;
			background: url('../../../assets/screen1/border.svg');
			color: #7ce1ff;
			top: -3px;
			right: 8px;
		}
		.static-content {
			width: 100%;
			height: 100%;
			display: flex;
			align-items: center;
			justify-content: center;
			color: #ebebeb;
			font-size: 14px;
		}
	}
}
</style>