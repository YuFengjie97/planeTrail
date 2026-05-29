# planeTrail

![preview](./preview.png)

> 本来想用planeGeo来模拟拖尾轨迹,写着写着成缎带了
> 反正都是一个东西
> 这使用tsl的计算节点来定义缎带顶点位置的
> 基本思路是,planeGeo通过分段来确定计算节点数目(idx)
> widthSegmentNum = 100的话,那么planeGeo一侧是100+1个点
> path用mx_noise_vec3或者什么其他sin复合函数
> 根据idx来构造path progress,因为mx_noise是无限的,也不用关心progress越界啥的,这点在通过前一个idx来计算位置特别方便
> 实际计算节点只计算了一条线的点的位置
> 然后需要来构造tan(前进方向)normal(面的法向)
> 然后在positionNode中通过biTangent来延申缎带面,至于应该向哪一侧延申,通过判断vertexIdx是否大于100+1来判断,顺便说一下,vertexIdx的排序方式是先排上面一侧,再排下面一侧,这一点,查看position 属性点的位置也能看出来
