import { Request, Response } from 'express';
import * as gastosService from '../services/gastosService';
import { format } from 'date-fns';

type ParamId = { id: string };

export const listar = async (req: Request, res: Response) => {
  const dataInicio = req.query.data_inicio as string | undefined;
  const dataFim    = req.query.data_fim    as string | undefined;
  const data = await gastosService.listar(req.userId!, dataInicio, dataFim);
  res.json(data);
};

export const resumo = async (req: Request, res: Response) => {
  const mes = (req.query.mes as string | undefined) ?? format(new Date(), 'yyyy-MM');
  const data = await gastosService.resumo(req.userId!, mes);
  res.json(data);
};

export const criar = async (req: Request, res: Response) => {
  const gasto = await gastosService.criar(req.userId!, req.body);
  res.status(201).json(gasto);
};

export const atualizar = async (req: Request<ParamId>, res: Response) => {
  const gasto = await gastosService.atualizar(req.params.id, req.userId!, req.body);
  if (!gasto) return res.status(404).json({ error: 'Gasto não encontrado' });
  res.json(gasto);
};

export const deletar = async (req: Request<ParamId>, res: Response) => {
  await gastosService.deletar(req.params.id, req.userId!);
  res.status(204).send();
};
