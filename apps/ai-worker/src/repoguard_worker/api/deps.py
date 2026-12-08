from typing import Annotated

from arq.connections import ArqRedis
from fastapi import Depends, Request


def get_arq(request: Request) -> ArqRedis:
    arq: ArqRedis = request.app.state.arq
    return arq


ArqDep = Annotated[ArqRedis, Depends(get_arq)]